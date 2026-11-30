import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CheckoutForm } from '../types';
import { StoreProvider } from '../context/StoreProvider';
import { useStore, type StoreContextValue } from '../context/storeContext';

let store: StoreContextValue;
function Capture() { store = useStore(); return null; }
function mount() { return render(<StoreProvider><Capture /></StoreProvider>); }
const form: CheckoutForm = {
  fullName: 'Test Customer', phone: '01712345678', email: 'test@example.com', division: 'Dhaka', district: 'Dhaka', area: 'Banani', address: 'House 10, Road 5, Banani', payment: 'Cash on Delivery', paymentPhone: '', transactionId: '', cardNumber: '', cardExpiry: '', cardCvv: '', notes: '',
};

describe('live store provider workflows', () => {
  beforeEach(() => { localStorage.clear(); });
  afterEach(() => { cleanup(); localStorage.clear(); });

  it('persists cart variations and enforces total stock across selections', () => {
    mount();
    act(() => { expect(store.addToCart('p01', 7, 'Black', 'Leather')).toBe(true); });
    act(() => { expect(store.addToCart('p01', 2, 'Midnight', 'Steel Bracelet')).toBe(false); });
    expect(store.cart).toHaveLength(1);
    expect(store.cart[0]).toMatchObject({ productId: 'p01', quantity: 7, color: 'Black', strap: 'Leather' });
    expect(JSON.parse(localStorage.getItem('tempo-cart')!)[0].quantity).toBe(7);
    act(() => store.updateCartQuantity(store.cart[0].key, 8));
    expect(store.cart[0].quantity).toBe(8);
    act(() => store.updateCartQuantity(store.cart[0].key, 9));
    expect(store.cart[0].quantity).toBe(8);
  });

  it('persists wishlist and limits comparison to three products', () => {
    mount();
    act(() => store.toggleWishlist('p01'));
    expect(store.wishlist).toEqual(['p01']);
    expect(JSON.parse(localStorage.getItem('tempo-wishlist')!)).toEqual(['p01']);
    ['p01', 'p02', 'p03'].forEach((id) => act(() => store.toggleCompare(id)));
    expect(store.compare).toHaveLength(3);
    act(() => store.toggleCompare('p04'));
    expect(store.compare).toHaveLength(3);
  });

  it('applies a valid coupon, creates an order and reduces inventory', () => {
    mount();
    const originalOrders = store.orders.length;
    act(() => { store.addToCart('p01', 2); });
    act(() => { expect(store.applyCoupon('welcome10').ok).toBe(true); });
    let orderId = '';
    act(() => { orderId = store.createOrder(form).id; });
    const order = store.orders[0];
    expect(orderId).toMatch(/^TMP-/);
    expect(store.orders).toHaveLength(originalOrders + 1);
    expect(order.subtotal).toBe(57800);
    expect(order.discount).toBe(5780);
    expect(order.total).toBe(52020);
    expect(order.status).toBe('Pending');
    expect(order.demo).toBe(true);
    expect(store.products.find((product) => product.id === 'p01')!.stock).toBe(6);
    expect(store.cart).toEqual([]);
    expect(store.couponCode).toBe('');
  });

  it('rejects coupons below their minimum subtotal', () => {
    mount();
    act(() => { store.addToCart('p09', 1); });
    act(() => { expect(store.applyCoupon('TEMPO500').ok).toBe(false); });
    expect(store.couponCode).toBe('');
  });

  it('supports role-gated demo login and admin product/order updates', () => {
    mount();
    act(() => { expect(store.login('admin@tempo.demo', 'wrong-password', undefined, 'admin').ok).toBe(false); });
    act(() => { expect(store.login('admin@tempo.demo', 'tempo2026', undefined, 'admin').ok).toBe(true); });
    expect(store.user!.role).toBe('admin');
    act(() => store.saveProduct({ ...store.products[0], name: 'Meridian Test Edition', stock: 17 }));
    expect(store.products[0]).toMatchObject({ name: 'Meridian Test Edition', stock: 17 });
    const id = store.orders[0].id;
    act(() => store.updateOrderStatus(id, 'Shipped'));
    expect(store.orders[0].status).toBe('Shipped');
  });

  it('replaces the administrator credential pair and rejects the old pair after logout', () => {
    mount();
    act(() => { store.login('admin@tempo.demo', 'tempo2026', undefined, 'admin'); });
    act(() => { expect(store.updateAdminCredentials('wrong-password', 'owner@tempo.demo', 'newTempo2026').ok).toBe(false); });
    act(() => { expect(store.updateAdminCredentials('tempo2026', 'owner@tempo.demo', 'newTempo2026').ok).toBe(true); });
    expect(store.adminEmail).toBe('owner@tempo.demo');
    expect(store.adminIsDefault).toBe(false);
    expect(store.user?.email).toBe('owner@tempo.demo');
    expect(JSON.parse(localStorage.getItem('tempo-admin-credentials')!)).toEqual({ email: 'owner@tempo.demo', password: 'newTempo2026' });
    act(() => store.logout());
    act(() => { expect(store.login('admin@tempo.demo', 'tempo2026', undefined, 'admin').ok).toBe(false); });
    act(() => { expect(store.login('owner@tempo.demo', 'newTempo2026', undefined, 'admin').ok).toBe(true); });
    expect(store.user?.role).toBe('admin');
  });

  it('persists brand identity and updates the favicon globally', () => {
    mount();
    act(() => store.updateSettings({ ...store.settings, brandName: 'AUREL', siteTitle: 'AUREL — Time, well chosen.', faviconUrl: '/aurel-icon.svg' }, 'Brand saved.'));
    expect(store.settings.brandName).toBe('AUREL');
    expect(JSON.parse(localStorage.getItem('tempo-settings')!).siteTitle).toBe('AUREL — Time, well chosen.');
    expect(document.querySelector<HTMLLinkElement>("link[rel~='icon']")?.href).toContain('/aurel-icon.svg');
  });

  it('restores saved state after the provider remounts', () => {
    const first = mount();
    act(() => store.toggleWishlist('p02'));
    first.unmount();
    mount();
    expect(store.wishlist).toEqual(['p02']);
  });
});
