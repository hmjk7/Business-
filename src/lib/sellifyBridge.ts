import crypto from 'node:crypto';
import type {
  SellifyCategory,
  SellifyOrder,
  SellifyProduct,
  SellifyPublicStatus,
  SellifyStoreSummary,
  SellifyWebhookEvent,
} from './sellifyMapper.ts';

export interface SellifyRuntimeConfig {
  baseUrl: string;
  publicKey: string;
  secretKey: string;
  webhookSecret: string;
}

export interface BridgeResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

export interface ProcessedWebhookResult {
  received: true;
  duplicate: boolean;
  event: string;
  deliveryId?: string;
  action: 'upsert' | 'delete' | 'noop';
  sku?: string;
  product?: SellifyProduct;
}

const processedDeliveries = new Set<string>();
const webhookUpserts = new Map<string, SellifyProduct>();
const webhookDeletes = new Set<string>();
const recentWebhookEvents: SellifyWebhookEvent[] = [];
const sseSubscribers = new Set<(event: SellifyWebhookEvent) => void>();

function normalizeBaseUrl(raw: string | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return '';
  }
}

export function getSellifyConfig(env: NodeJS.ProcessEnv = process.env): SellifyRuntimeConfig {
  return {
    baseUrl: normalizeBaseUrl(env.SELLIFY_BASE_URL),
    publicKey: (env.SELLIFY_PUBLIC_KEY || '').trim(),
    secretKey: (env.SELLIFY_SECRET_KEY || '').trim(),
    webhookSecret: (env.SELLIFY_WEBHOOK_SECRET || '').trim(),
  };
}

export function getSellifyPublicStatus(env: NodeJS.ProcessEnv = process.env): SellifyPublicStatus {
  const cfg = getSellifyConfig(env);
  return {
    configured: Boolean(cfg.baseUrl && (cfg.publicKey || cfg.secretKey)),
    hasBaseUrl: Boolean(cfg.baseUrl),
    hasPublicKey: Boolean(cfg.publicKey),
    hasSecretKey: Boolean(cfg.secretKey),
    hasWebhookSecret: Boolean(cfg.webhookSecret),
    webhookPath: '/api/webhooks/sellify',
  };
}

export function verifySellifySignature(
  rawBody: string,
  signatureHeader: string | null | undefined,
  secret: string,
  nowSec = Math.floor(Date.now() / 1000),
): boolean {
  if (!signatureHeader || !secret) return false;
  const parts: Record<string, string> = {};
  for (const segment of signatureHeader.split(',')) {
    const idx = segment.indexOf('=');
    if (idx <= 0) continue;
    const key = segment.slice(0, idx).trim();
    const val = segment.slice(idx + 1).trim();
    if (key && val) parts[key] = val;
  }

  const timestamp = parts.t;
  const v1 = parts.v1;
  if (!timestamp || !v1 || !/^[a-f0-9]+$/i.test(v1)) return false;

  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum)) return false;
  const ageSec = Math.abs(nowSec - tsNum);
  if (ageSec > 300) return false;

  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${rawBody}`)
    .digest('hex');

  const sigBuf = Buffer.from(v1, 'hex');
  const expBuf = Buffer.from(expectedHex, 'hex');
  return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
}

async function requestSellify<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST';
    scope: 'public' | 'secret';
    body?: unknown;
    fetchImpl?: typeof fetch;
    env?: NodeJS.ProcessEnv;
  },
): Promise<BridgeResult<T>> {
  const cfg = getSellifyConfig(options.env);
  if (!cfg.baseUrl) {
    return { ok: false, status: 503, error: 'SELLIFY_BASE_URL is not configured on the server.' };
  }

  const apiKey = options.scope === 'public' ? cfg.publicKey || cfg.secretKey : cfg.secretKey;
  if (!apiKey) {
    const missingName = options.scope === 'public' ? 'SELLIFY_PUBLIC_KEY' : 'SELLIFY_SECRET_KEY';
    return { ok: false, status: 503, error: `${missingName} is not configured on the server.` };
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const doFetch = options.fetchImpl ?? fetch;
  try {
    const response = await doFetch(`${cfg.baseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: 'no-store',
    });
    const text = await response.text();
    let parsed: T | { error?: string; message?: string } | undefined;
    try {
      parsed = text ? (JSON.parse(text) as T) : undefined;
    } catch {
      parsed = undefined;
    }

    if (!response.ok) {
      const errObj = parsed as { error?: string; message?: string } | undefined;
      return {
        ok: false,
        status: response.status,
        error: errObj?.error || errObj?.message || `Sellify API returned HTTP ${response.status}`,
      };
    }

    return { ok: true, status: response.status, data: parsed as T };
  } catch (error) {
    return {
      ok: false,
      status: 502,
      error: error instanceof Error ? error.message : 'Unable to reach Sellify API.',
    };
  }
}

export async function fetchSellifyProducts(
  params?: { category?: string; search?: string; updatedAfter?: string },
  opts?: { fetchImpl?: typeof fetch; env?: NodeJS.ProcessEnv },
) {
  const qs = new URLSearchParams();
  if (params?.category) qs.set('category', params.category);
  if (params?.search) qs.set('search', params.search);
  if (params?.updatedAfter) qs.set('updatedAfter', params.updatedAfter);
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return requestSellify<{ store?: SellifyStoreSummary; count?: number; products: SellifyProduct[] }>(
    `/products${query}`,
    { scope: 'public', ...opts },
  );
}

export async function fetchSellifyCategories(opts?: { fetchImpl?: typeof fetch; env?: NodeJS.ProcessEnv }) {
  return requestSellify<{ store?: SellifyStoreSummary; categories: SellifyCategory[] }>('/categories', {
    scope: 'public',
    ...opts,
  });
}

export async function syncProductsToSellify(
  products: Array<{
    externalId?: string;
    title: string;
    sku?: string;
    priceCents?: number;
    price?: number;
    category?: string;
    inventoryCount?: number;
    images?: string[];
    description?: string;
    isPublished?: boolean;
  }>,
  opts?: { fetchImpl?: typeof fetch; env?: NodeJS.ProcessEnv },
) {
  return requestSellify<{
    syncedCount: number;
    createdCount: number;
    updatedCount: number;
    productsCount: number;
    products: SellifyProduct[];
  }>('/products/sync', {
    method: 'POST',
    scope: 'secret',
    body: { products: products.slice(0, 50) },
    ...opts,
  });
}

export async function syncOrderToSellify(
  payload: {
    externalOrderId?: string;
    orderNumber?: string;
    source?: string;
    customer: { name: string; email: string };
    shippingAddress?: {
      line1?: string;
      city?: string;
      state?: string;
      postalCode?: string;
      country?: string;
    };
    items: Array<{
      title?: string;
      sku: string;
      unitPriceCents?: number;
      quantity: number;
      image?: string;
    }>;
    paymentIntentId?: string;
  },
  opts?: { fetchImpl?: typeof fetch; env?: NodeJS.ProcessEnv },
) {
  return requestSellify<{ order: SellifyOrder }>('/orders', {
    method: 'POST',
    scope: 'secret',
    body: payload,
    ...opts,
  });
}

export async function fetchSellifyOrders(
  params?: { status?: string; updatedAfter?: string; limit?: number },
  opts?: { fetchImpl?: typeof fetch; env?: NodeJS.ProcessEnv },
) {
  const qs = new URLSearchParams();
  if (params?.status) qs.set('status', params.status);
  if (params?.updatedAfter) qs.set('updatedAfter', params.updatedAfter);
  if (params?.limit) qs.set('limit', String(params.limit));
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return requestSellify<{
    store?: SellifyStoreSummary;
    count: number;
    totalMatched?: number;
    orders: SellifyOrder[];
  }>(`/orders${query}`, {
    scope: 'secret',
    ...opts,
  });
}

export async function trackSellifyOrder(
  orderNumber: string,
  opts?: { fetchImpl?: typeof fetch; env?: NodeJS.ProcessEnv },
) {
  return requestSellify<{ order: SellifyOrder }>(`/orders/${encodeURIComponent(orderNumber)}`, {
    scope: 'secret',
    ...opts,
  });
}

export function applySellifyWebhookPayload(payload: SellifyWebhookEvent): ProcessedWebhookResult {
  const deliveryId = payload.deliveryId;
  if (deliveryId && processedDeliveries.has(deliveryId)) {
    return {
      received: true,
      duplicate: true,
      event: payload.event,
      deliveryId,
      action: 'noop',
      sku: payload.product?.sku,
      product: payload.product,
    };
  }

  if (deliveryId) {
    if (processedDeliveries.size >= 500) {
      const oldest = processedDeliveries.values().next().value;
      if (oldest) processedDeliveries.delete(oldest);
    }
    processedDeliveries.add(deliveryId);
  }

  const product = payload.product;
  const productKey = product?.externalId || product?.id || product?.sku || '';
  const isDelete = payload.event === 'product.deleted' || Boolean(product?.deleted);

  if (isDelete && productKey) {
    webhookUpserts.delete(productKey);
    if (product?.id) webhookUpserts.delete(product.id);
    if (product?.sku) webhookUpserts.delete(product.sku);
    webhookDeletes.add(productKey);
    if (product?.id) webhookDeletes.add(product.id);
    if (product?.sku) webhookDeletes.add(product.sku);
  } else if (product && productKey) {
    webhookDeletes.delete(productKey);
    if (product.id) webhookDeletes.delete(product.id);
    if (product.sku) webhookDeletes.delete(product.sku);
    webhookUpserts.set(productKey, product);
  }

  recentWebhookEvents.push(payload);
  if (recentWebhookEvents.length > 100) {
    recentWebhookEvents.shift();
  }

  sseSubscribers.forEach((listener) => {
    try {
      listener(payload);
    } catch {
      // Ignore closed subscriber callbacks
    }
  });

  return {
    received: true,
    duplicate: false,
    event: payload.event,
    deliveryId,
    action: isDelete ? 'delete' : product ? 'upsert' : 'noop',
    sku: product?.sku,
    product,
  };
}

export function getWebhookSnapshot() {
  return {
    upserts: Array.from(webhookUpserts.values()),
    deletedKeys: Array.from(webhookDeletes.values()),
    recentEvents: [...recentWebhookEvents],
  };
}

export function subscribeWebhookEvents(listener: (event: SellifyWebhookEvent) => void): () => void {
  sseSubscribers.add(listener);
  return () => {
    sseSubscribers.delete(listener);
  };
}

export function resetWebhookStoreForTests(): void {
  processedDeliveries.clear();
  webhookUpserts.clear();
  webhookDeletes.clear();
  recentWebhookEvents.length = 0;
}
