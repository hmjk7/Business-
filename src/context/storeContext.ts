import { createContext, useContext } from 'react';
import type { CartItem, CheckoutForm, Coupon, Order, OrderStatus, Product, Review, Settings, User } from '../types';

export interface StoreContextValue {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  compare: string[];
  recentlyViewed: string[];
  orders: Order[];
  coupons: Coupon[];
  couponCode: string;
  user: User | null;
  settings: Settings;
  adminEmail: string;
  adminIsDefault: boolean;
  customCategories: string[];
  customBrands: string[];
  quickView: Product | null;
  setQuickView: (product: Product | null) => void;
  addToCart: (productId: string, quantity?: number, color?: string, strap?: string) => boolean;
  updateCartQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  toggleCompare: (productId: string) => void;
  addRecentlyViewed: (productId: string) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  clearCoupon: () => void;
  createOrder: (form: CheckoutForm) => Order;
  login: (email: string, password: string, name?: string, scope?: 'customer' | 'admin') => { ok: boolean; message: string };
  updateAdminCredentials: (currentPassword: string, email: string, password: string) => { ok: boolean; message: string };
  logout: () => void;
  updateProfile: (profile: Partial<User>) => void;
  saveProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  addReview: (productId: string, review: Review) => void;
  deleteReview: (productId: string, reviewId: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateSettings: (settings: Settings, message?: string) => void;
  saveCoupon: (coupon: Coupon) => void;
  deleteCoupon: (code: string) => void;
  addTaxonomy: (kind: 'category' | 'brand', name: string) => void;
  removeTaxonomy: (kind: 'category' | 'brand', name: string) => void;
  syncCatalogWithSellify: () => Promise<boolean>;
  pullCatalogFromSellify: () => Promise<boolean>;
  syncOrdersFromSellify: () => Promise<boolean>;
  refreshOrderTracking: (orderIdOrNumber: string) => Promise<Order | null>;
  resetDemo: () => void;
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
}
