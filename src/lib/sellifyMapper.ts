import type { Order, OrderStatus, Product, WatchCategory } from '../types/index.ts';

export interface SellifyStoreSummary {
  id: string;
  storeName: string;
  platform?: string;
}

export interface SellifyProduct {
  id: string;
  externalId?: string;
  storeId?: string;
  title: string;
  slug?: string;
  sku?: string;
  description?: string;
  priceCents?: number;
  price?: number;
  priceFormatted?: string;
  currency?: string;
  category?: string;
  inventoryCount?: number;
  inStock?: boolean;
  isPublished?: boolean;
  images?: string[];
  variants?: unknown[];
  updatedAt?: string;
  deleted?: boolean;
}

export interface SellifyCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  productCount?: number;
}

export interface SellifyOrderItem {
  productId?: string;
  title: string;
  sku: string;
  quantity: number;
  unitPrice?: number;
  unitPriceCents?: number;
  image?: string;
}

export interface SellifyShippingAddress {
  line1?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface SellifyOrder {
  id: string;
  externalOrderId?: string;
  orderNumber?: string;
  storeId?: string;
  status: string;
  totalAmountCents?: number;
  totalFormatted?: string;
  currency?: string;
  customerName?: string;
  customerEmail?: string;
  trackingNumber?: string;
  shippingCarrier?: string;
  items?: SellifyOrderItem[];
  shippingAddress?: SellifyShippingAddress;
  createdAt?: string;
  updatedAt?: string;
}

export interface SellifyWebhookEvent {
  event: 'product.created' | 'product.updated' | 'product.stock_changed' | 'product.deleted';
  deliveryId?: string;
  timestamp?: string;
  store?: SellifyStoreSummary;
  product?: SellifyProduct;
}

export interface SellifyPublicStatus {
  configured: boolean;
  hasBaseUrl: boolean;
  hasPublicKey: boolean;
  hasSecretKey: boolean;
  hasWebhookSecret: boolean;
  webhookPath: string;
}

const KNOWN_CATEGORIES: WatchCategory[] = [
  'Smart',
  'Classic',
  'Luxury',
  'Vintage',
  'Sports',
  'Digital',
  'Couple',
  'Minimalist',
  'Kids',
];

export function sanitizeHttpsUrl(rawUrl: string | undefined, originUrl?: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = trimmed.startsWith('/') && originUrl ? new URL(trimmed, originUrl) : new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function normalizeSafeImageUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/images/') || trimmed.startsWith('/assets/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function mapTempoProductToSellify(product: Product, originUrl?: string) {
  const safeImages = product.images
    .map((img) => sanitizeHttpsUrl(img, originUrl))
    .filter((img): img is string => Boolean(img))
    .slice(0, 6);

  return {
    externalId: product.id,
    title: product.name.trim().slice(0, 160),
    sku: (product.sku || product.id).trim(),
    priceCents: Math.max(0, Math.round(Number(product.price) * 100)),
    category: product.category || 'Classic',
    inventoryCount: Math.max(0, Math.round(Number(product.stock ?? 25))),
    images: safeImages,
    description: product.description?.trim().slice(0, 2000),
    isPublished: true,
  };
}

function resolveCategory(rawCategory: string | undefined): WatchCategory {
  if (!rawCategory) return 'Classic';
  const match = KNOWN_CATEGORIES.find((cat) => cat.toLowerCase() === rawCategory.trim().toLowerCase());
  return match ?? (rawCategory.trim() as WatchCategory);
}

export function mapSellifyProductToTempo(sellifyProduct: SellifyProduct, existing?: Product): Product {
  const rawCents =
    typeof sellifyProduct.priceCents === 'number'
      ? sellifyProduct.priceCents
      : typeof sellifyProduct.price === 'number'
        ? Math.round(sellifyProduct.price * 100)
        : existing
          ? existing.price * 100
          : 0;
  const price = Math.max(0, Math.round(rawCents / 100));
  const safeImages = (sellifyProduct.images ?? [])
    .map((img) => normalizeSafeImageUrl(img))
    .filter((img): img is string => Boolean(img));
  const images = safeImages.length > 0 ? safeImages : existing?.images ?? ['/images/watch-01.jpg'];
  const stock =
    typeof sellifyProduct.inventoryCount === 'number'
      ? Math.max(0, Math.round(sellifyProduct.inventoryCount))
      : sellifyProduct.inStock === false
        ? 0
        : existing?.stock ?? 25;

  const id = existing?.id || sellifyProduct.externalId || sellifyProduct.id;
  const sku = (sellifyProduct.sku || existing?.sku || id).trim();

  if (existing) {
    return {
      ...existing,
      name: sellifyProduct.title?.trim() || existing.name,
      sku,
      category: sellifyProduct.category ? resolveCategory(sellifyProduct.category) : existing.category,
      description: sellifyProduct.description?.trim() || existing.description,
      price,
      stock,
      images,
    };
  }

  return {
    id,
    name: sellifyProduct.title?.trim() || 'Sellify Timepiece',
    brand: 'TEMPO',
    category: resolveCategory(sellifyProduct.category),
    type: 'Quartz',
    gender: 'Unisex',
    price,
    description: sellifyProduct.description?.trim() || 'Curated timepiece synchronized from Sellify Dashboard.',
    images,
    colors: [{ name: 'Obsidian', hex: '#101B2D' }],
    straps: ['Leather Strap'],
    stock,
    sku,
    rating: 4.8,
    reviewCount: 0,
    featured: false,
    newArrival: true,
    bestSeller: false,
    createdAt: sellifyProduct.updatedAt || new Date().toISOString(),
    popularity: 80,
    specs: {
      Movement: 'Precision Movement',
      'Case diameter': '40 mm',
      'Water resistance': '5 ATM',
    },
    features: ['Synced via Sellify Dashboard'],
    reviews: [],
  };
}

export function mapTempoOrderToSellify(order: Order, products: Product[] = [], originUrl?: string) {
  const productById = new Map(products.map((p) => [p.id, p]));
  const items = order.items.slice(0, 25).map((item) => {
    const matched = productById.get(item.productId);
    const safeImage = sanitizeHttpsUrl(item.image, originUrl);
    return {
      title: item.name,
      sku: item.sku || matched?.sku || item.productId,
      unitPriceCents: Math.max(0, Math.round(Number(item.unitPrice) * 100)),
      quantity: Math.max(1, Math.round(Number(item.quantity))),
      ...(safeImage ? { image: safeImage } : {}),
    };
  });

  return {
    externalOrderId: order.id,
    orderNumber: order.id,
    source: 'external_website',
    customer: {
      name: order.customer.name,
      email: order.customer.email,
    },
    shippingAddress: {
      line1: order.address.address,
      city: order.address.district,
      state: order.address.division,
      postalCode: order.address.area || '1000',
      country: 'BD',
    },
    items,
    paymentIntentId:
      order.paymentReference || `${order.payment.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${order.id}`,
  };
}

export function mapSellifyOrderStatusToTempo(status: string | undefined): OrderStatus {
  const normalized = (status || '').trim().toLowerCase();
  if (normalized === 'paid' || normalized === 'confirmed') return 'Confirmed';
  if (normalized === 'processing') return 'Processing';
  if (normalized === 'shipped' || normalized === 'in_transit') return 'Shipped';
  if (normalized === 'delivered' || normalized === 'fulfilled') return 'Delivered';
  if (normalized === 'cancelled' || normalized === 'canceled' || normalized === 'refunded') return 'Cancelled';
  return 'Pending';
}

export function mapSellifyOrderToTempo(sellifyOrder: SellifyOrder, existing?: Order): Order {
  const mappedItems = (sellifyOrder.items ?? []).map((item) => {
    const cents = typeof item.unitPriceCents === 'number'
      ? item.unitPriceCents
      : typeof item.unitPrice === 'number'
        ? item.unitPrice
        : 0;
    return {
      productId: item.productId || item.sku || 'sellify-item',
      sku: item.sku,
      name: item.title,
      image: normalizeSafeImageUrl(item.image) || '/images/watch-01.jpg',
      unitPrice: Math.round(cents / 100),
      quantity: item.quantity || 1,
      variation: existing?.items.find((entry) => entry.sku === item.sku || entry.name === item.title)?.variation || 'Standard',
    };
  });

  const subtotal = existing?.subtotal ?? Math.round((sellifyOrder.totalAmountCents ?? 0) / 100);
  const total = existing?.total ?? Math.round((sellifyOrder.totalAmountCents ?? 0) / 100);

  return {
    id: existing?.id || sellifyOrder.externalOrderId || sellifyOrder.orderNumber || sellifyOrder.id,
    date: existing?.date || sellifyOrder.createdAt || new Date().toISOString(),
    customer: {
      name: sellifyOrder.customerName || existing?.customer.name || 'Sellify Customer',
      email: sellifyOrder.customerEmail || existing?.customer.email || 'customer@example.com',
      phone: existing?.customer.phone || '',
    },
    userId: existing?.userId,
    items: mappedItems.length > 0 ? mappedItems : existing?.items ?? [],
    address: existing?.address ?? {
      id: `addr-${sellifyOrder.id}`,
      label: 'Delivery',
      fullName: sellifyOrder.customerName || 'Sellify Customer',
      phone: '',
      division: sellifyOrder.shippingAddress?.state || 'Dhaka',
      district: sellifyOrder.shippingAddress?.city || 'Dhaka',
      area: sellifyOrder.shippingAddress?.postalCode || '',
      address: sellifyOrder.shippingAddress?.line1 || 'Synced from Sellify',
    },
    payment: existing?.payment || 'Card Payment',
    paymentReference: existing?.paymentReference,
    sellifyOrderNumber: sellifyOrder.orderNumber || existing?.sellifyOrderNumber,
    trackingNumber: sellifyOrder.trackingNumber || existing?.trackingNumber,
    shippingCarrier: sellifyOrder.shippingCarrier || existing?.shippingCarrier,
    sellifySynced: true,
    subtotal,
    discount: existing?.discount ?? 0,
    delivery: existing?.delivery ?? 0,
    total,
    coupon: existing?.coupon,
    status: mapSellifyOrderStatusToTempo(sellifyOrder.status),
    demo: true,
  };
}
