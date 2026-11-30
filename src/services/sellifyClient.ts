import type { Order, Product } from '../types/index.ts';
import {
  mapTempoOrderToSellify,
  mapTempoProductToSellify,
  type SellifyCategory,
  type SellifyOrder,
  type SellifyProduct,
  type SellifyPublicStatus,
  type SellifyWebhookEvent,
} from '../lib/sellifyMapper.ts';
import { isTestRuntime } from './firebase.ts';

export interface SellifyApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export interface SellifyWebhookSnapshot {
  upserts: SellifyProduct[];
  deletedKeys: string[];
  recentEvents: SellifyWebhookEvent[];
}

async function callSellifyProxy<T>(url: string, init?: RequestInit): Promise<SellifyApiResponse<T>> {
  try {
    const response = await fetch(url, {
      ...init,
      cache: 'no-store',
    });
    const payload = (await response.json().catch(() => ({}))) as T & { error?: string };
    if (!response.ok) {
      return { ok: false, error: payload.error || `Request failed (${response.status})` };
    }
    return { ok: true, data: payload };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Network error' };
  }
}

export async function fetchSellifyStatus(options?: { forceInTests?: boolean }): Promise<SellifyPublicStatus | null> {
  if (isTestRuntime() && !options?.forceInTests) return null;
  const res = await callSellifyProxy<SellifyPublicStatus>('/api/sellify/status');
  return res.ok && res.data ? res.data : null;
}

export async function pullSellifyProducts(
  params?: { category?: string; search?: string; updatedAfter?: string },
  options?: { forceInTests?: boolean },
): Promise<SellifyApiResponse<{ products: SellifyProduct[]; count?: number }>> {
  if (isTestRuntime() && !options?.forceInTests) return { ok: false, error: 'Skipped in tests' };
  const qs = new URLSearchParams();
  if (params?.category) qs.set('category', params.category);
  if (params?.search) qs.set('search', params.search);
  if (params?.updatedAfter) qs.set('updatedAfter', params.updatedAfter);
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return callSellifyProxy<{ products: SellifyProduct[]; count?: number }>(`/api/sellify/products${query}`);
}

export async function pullSellifyCategories(
  options?: { forceInTests?: boolean },
): Promise<SellifyApiResponse<{ categories: SellifyCategory[] }>> {
  if (isTestRuntime() && !options?.forceInTests) return { ok: false, error: 'Skipped in tests' };
  return callSellifyProxy<{ categories: SellifyCategory[] }>('/api/sellify/categories');
}

export async function pushProductsToSellify(
  products: Product[],
  options?: { forceInTests?: boolean },
): Promise<SellifyApiResponse<{ syncedCount: number; createdCount: number; updatedCount: number }>> {
  if ((isTestRuntime() && !options?.forceInTests) || products.length === 0) {
    return { ok: false, error: 'Skipped' };
  }
  const originUrl = typeof window !== 'undefined' ? window.location.origin : undefined;
  let totalSynced = 0;
  let totalCreated = 0;
  let totalUpdated = 0;

  for (let i = 0; i < products.length; i += 50) {
    const chunk = products.slice(i, i + 50).map((product) => mapTempoProductToSellify(product, originUrl));
    const res = await callSellifyProxy<{
      syncedCount: number;
      createdCount: number;
      updatedCount: number;
    }>('/api/sellify/products/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ products: chunk }),
    });
    if (!res.ok) return res;
    totalSynced += res.data?.syncedCount ?? chunk.length;
    totalCreated += res.data?.createdCount ?? 0;
    totalUpdated += res.data?.updatedCount ?? 0;
  }

  return {
    ok: true,
    data: { syncedCount: totalSynced, createdCount: totalCreated, updatedCount: totalUpdated },
  };
}

export async function pushOrderToSellify(
  order: Order,
  products: Product[],
  options?: { forceInTests?: boolean },
): Promise<SellifyApiResponse<{ order: SellifyOrder }>> {
  if (isTestRuntime() && !options?.forceInTests) return { ok: false, error: 'Skipped in tests' };
  const originUrl = typeof window !== 'undefined' ? window.location.origin : undefined;
  const payload = mapTempoOrderToSellify(order, products, originUrl);
  return callSellifyProxy<{ order: SellifyOrder }>('/api/sellify/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function pullSellifyOrders(
  params?: { status?: string; updatedAfter?: string; limit?: number },
  options?: { forceInTests?: boolean },
): Promise<SellifyApiResponse<{ orders: SellifyOrder[]; count: number }>> {
  if (isTestRuntime() && !options?.forceInTests) return { ok: false, error: 'Skipped in tests' };
  const qs = new URLSearchParams();
  if (params?.status) qs.set('status', params.status);
  if (params?.updatedAfter) qs.set('updatedAfter', params.updatedAfter);
  if (params?.limit) qs.set('limit', String(params.limit));
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return callSellifyProxy<{ orders: SellifyOrder[]; count: number }>(`/api/sellify/orders${query}`);
}

export async function trackOrderInSellify(
  orderNumber: string,
  options?: { forceInTests?: boolean },
): Promise<SellifyApiResponse<{ order: SellifyOrder }>> {
  if ((isTestRuntime() && !options?.forceInTests) || !orderNumber.trim()) {
    return { ok: false, error: 'Skipped' };
  }
  return callSellifyProxy<{ order: SellifyOrder }>(`/api/sellify/orders/${encodeURIComponent(orderNumber.trim())}`);
}

export function subscribeSellifyWebhookEvents(
  handlers: {
    onSnapshot?: (snapshot: SellifyWebhookSnapshot) => void;
    onEvent: (event: SellifyWebhookEvent) => void;
  },
  options?: { forceInTests?: boolean },
): () => void {
  if (isTestRuntime() && !options?.forceInTests) {
    return () => undefined;
  }

  let closed = false;

  void callSellifyProxy<SellifyWebhookSnapshot>('/api/sellify/webhook-events').then((res) => {
    if (!closed && res.ok && res.data && handlers.onSnapshot) {
      handlers.onSnapshot(res.data);
    }
  });

  if (typeof EventSource === 'undefined') {
    return () => {
      closed = true;
    };
  }

  const stream = new EventSource('/api/sellify/stream');
  const listener = (message: MessageEvent<string>) => {
    if (closed) return;
    try {
      const parsed = JSON.parse(message.data) as SellifyWebhookEvent;
      handlers.onEvent(parsed);
    } catch {
      // Ignore malformed SSE packets
    }
  };
  stream.addEventListener('sellify', listener);

  return () => {
    closed = true;
    stream.removeEventListener('sellify', listener);
    stream.close();
  };
}
