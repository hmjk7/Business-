export type WatchCategory = 'Smart' | 'Classic' | 'Luxury' | 'Vintage' | 'Sports' | 'Digital' | 'Couple' | 'Minimalist' | 'Kids';
export type Gender = 'Men' | 'Women' | 'Unisex' | 'Kids';
export type OrderStatus = 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: WatchCategory;
  type: string;
  gender: Gender;
  price: number;
  originalPrice?: number;
  description: string;
  images: string[];
  colors: { name: string; hex: string }[];
  straps: string[];
  stock: number;
  sku: string;
  rating: number;
  reviewCount: number;
  featured: boolean;
  newArrival: boolean;
  bestSeller: boolean;
  createdAt: string;
  popularity: number;
  specs: Record<string, string>;
  features: string[];
  reviews: Review[];
}

export interface CartItem {
  key: string;
  productId: string;
  quantity: number;
  color: string;
  strap: string;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  address: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin';
  addresses: Address[];
}

export type PaymentMethod = 'Cash on Delivery' | 'bKash' | 'Nagad' | 'Rocket' | 'Card Payment';

export interface Order {
  id: string;
  date: string;
  customer: { name: string; email: string; phone: string };
  userId?: string;
  items: {
    productId: string;
    sku?: string;
    name: string;
    image: string;
    unitPrice: number;
    quantity: number;
    variation: string;
  }[];
  address: Address;
  payment: PaymentMethod;
  paymentReference?: string;
  sellifyOrderNumber?: string;
  trackingNumber?: string;
  shippingCarrier?: string;
  sellifySynced?: boolean;
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
  coupon?: string;
  status: OrderStatus;
  demo: true;
}

export interface Settings {
  brandName: string;
  logoUrl: string;
  faviconUrl: string;
  siteTitle: string;
  announcement: string;
  freeShippingThreshold: number;
  deliveryInside: number;
  deliveryOutside: number;
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroProductId: string;
  heroImageUrl: string;
  collectionEyebrow: string;
  collectionTitle: string;
  collectionDescription: string;
  collectionProductId: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
}

export interface AdminCredentials {
  email: string;
  password: string;
}

export interface Coupon {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minimum: number;
  active: boolean;
}

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface CheckoutForm {
  fullName: string;
  phone: string;
  email: string;
  division: string;
  district: string;
  area: string;
  address: string;
  payment: PaymentMethod;
  paymentPhone: string;
  transactionId: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  notes: string;
}
