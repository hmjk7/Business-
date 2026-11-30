import { useEffect, useState, type ReactNode } from 'react';
import type { AdminCredentials, CartItem, CheckoutForm, Coupon, Order, OrderStatus, Product, Review, Settings, User } from '../types';
import { initialProducts } from '../data/products';
import { defaultAdminCredentials, defaultCoupons, defaultSettings, seedOrders } from '../data/store';
import { cartDetails } from '../utils/shop';
import { usePersistentState } from '../utils/usePersistentState';
import { StoreContext } from './storeContext';
import ToastStack from '../components/ToastStack';

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = usePersistentState<Product[]>('tempo-products', initialProducts);
  const [cart, setCart] = usePersistentState<CartItem[]>('tempo-cart', []);
  const [wishlist, setWishlist] = usePersistentState<string[]>('tempo-wishlist', []);
  const [compare, setCompare] = usePersistentState<string[]>('tempo-compare', []);
  const [recentlyViewed, setRecentlyViewed] = usePersistentState<string[]>('tempo-recent', []);
  const [orders, setOrders] = usePersistentState<Order[]>('tempo-orders', seedOrders);
  const [coupons, setCoupons] = usePersistentState<Coupon[]>('tempo-coupons', defaultCoupons);
  const [couponCode, setCouponCode] = usePersistentState('tempo-coupon', '');
  const [user, setUser] = usePersistentState<User | null>('tempo-user', null);
  const [adminCredentials, setAdminCredentials] = usePersistentState<AdminCredentials>('tempo-admin-credentials', defaultAdminCredentials);
  const [storedSettings, setSettings] = usePersistentState<Partial<Settings>>('tempo-settings', defaultSettings);
  const settings: Settings = { ...defaultSettings, ...storedSettings };
  if (storedSettings.heroTitle === 'TIMELESS STYLE. MODERN PRECISION.') {
    settings.heroEyebrow = defaultSettings.heroEyebrow;
    settings.heroTitle = defaultSettings.heroTitle;
    settings.heroDescription = defaultSettings.heroDescription;
  }
  if (storedSettings.collectionTitle === 'For those who never stand still.') {
    settings.collectionEyebrow = defaultSettings.collectionEyebrow;
    settings.collectionTitle = defaultSettings.collectionTitle;
    settings.collectionDescription = defaultSettings.collectionDescription;
  }
  const [customCategories, setCustomCategories] = usePersistentState<string[]>('tempo-categories', []);
  const [customBrands, setCustomBrands] = usePersistentState<string[]>('tempo-brands', []);
  const [quickView, setQuickView] = useState<Product | null>(null);
  useEffect(() => {
    let icon = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!icon) { icon = document.createElement('link'); icon.rel = 'icon'; document.head.appendChild(icon); }
    if (icon) icon.href = settings.faviconUrl || '/favicon.svg';
  }, [settings.faviconUrl]);

  const notify = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    window.dispatchEvent(new CustomEvent('tempo-toast', { detail: { message, type } }));
  };
  const addToCart = (productId: string, quantity = 1, color?: string, strap?: string) => {
    const product = products.find((item) => item.id === productId);
    if (!product || product.stock < 1) { notify('This watch is currently out of stock.', 'error'); return false; }
    const selectedColor = color ?? product.colors[0].name;
    const selectedStrap = strap ?? product.straps[0];
    const key = `${productId}::${selectedColor}::${selectedStrap}`;
    const existing = cart.find((item) => item.key === key);
    const alreadyInCart = cart.filter((item) => item.productId === productId).reduce((sum, item) => sum + item.quantity, 0);
    if (alreadyInCart + quantity > product.stock) { notify(`Only ${product.stock} available in stock across all selections.`, 'error'); return false; }
    setCart(existing ? cart.map((item) => item.key === key ? { ...item, quantity: item.quantity + quantity } : item) : [...cart, { key, productId, quantity, color: selectedColor, strap: selectedStrap }]);
    notify(`${product.name} added to your bag.`);
    return true;
  };
  const updateCartQuantity = (key: string, quantity: number) => {
    const item = cart.find((entry) => entry.key === key);
    const product = products.find((entry) => entry.id === item?.productId);
    if (!item || !product) return;
    if (quantity < 1) { setCart(cart.filter((entry) => entry.key !== key)); return; }
    if (quantity > product.stock) { notify(`Only ${product.stock} available in stock.`, 'error'); return; }
    setCart(cart.map((entry) => entry.key === key ? { ...entry, quantity } : entry));
  };
  const toggleWishlist = (productId: string) => {
    const adding = !wishlist.includes(productId);
    setWishlist(adding ? [...wishlist, productId] : wishlist.filter((id) => id !== productId));
    notify(adding ? 'Saved to your wishlist.' : 'Removed from your wishlist.', 'info');
  };
  const toggleCompare = (productId: string) => {
    if (compare.includes(productId)) setCompare(compare.filter((id) => id !== productId));
    else if (compare.length >= 3) { notify('You can compare up to three watches.', 'error'); return; }
    else { setCompare([...compare, productId]); notify('Added to comparison.', 'info'); }
  };
  const applyCoupon = (code: string) => {
    const normalized = code.trim().toUpperCase();
    const coupon = coupons.find((item) => item.code === normalized && item.active);
    if (!coupon) return { ok: false, message: 'That code is not valid or has expired.' };
    const subtotal = cartDetails(cart, products).subtotal;
    if (subtotal < coupon.minimum) return { ok: false, message: `This code requires a minimum subtotal of ৳${coupon.minimum.toLocaleString()}.` };
    setCouponCode(normalized); notify(`${normalized} applied to your order.`);
    return { ok: true, message: 'Coupon applied.' };
  };
  const login = (email: string, password: string, name?: string, scope: 'customer' | 'admin' = 'customer') => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) return { ok: false, message: 'Enter a valid email address.' };
    if (scope === 'admin') {
      if (normalizedEmail !== adminCredentials.email.toLowerCase() || password !== adminCredentials.password) return { ok: false, message: 'Administrator email or password is incorrect.' };
      setUser({ id: 'admin', name: 'Store Administrator', email: adminCredentials.email, role: 'admin', addresses: [] });
      notify('Admin demonstration unlocked.');
      return { ok: true, message: 'Signed in.' };
    }
    if (normalizedEmail === adminCredentials.email.toLowerCase()) return { ok: false, message: 'Administrator access is only available through /admin.' };
    if (password.length < 6) return { ok: false, message: 'Password must be at least 6 characters.' };
    setUser({ id: `user-${normalizedEmail}`, name: name || normalizedEmail.split('@')[0].replace(/[._]/g, ' '), email: normalizedEmail, role: 'customer', addresses: [] });
    notify(`Welcome${name ? `, ${name}` : ''}.`);
    return { ok: true, message: 'Signed in.' };
  };
  const updateAdminCredentials = (currentPassword: string, email: string, password: string) => {
    if (currentPassword !== adminCredentials.password) return { ok: false, message: 'Your current password is incorrect.' };
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) return { ok: false, message: 'Enter a valid administrator email.' };
    if (password.trim().length < 8) return { ok: false, message: 'New password must be at least 8 characters.' };
    if (normalizedEmail === adminCredentials.email && password === adminCredentials.password) return { ok: false, message: 'Change the email or password before saving.' };
    setAdminCredentials({ email: normalizedEmail, password });
    if (user?.role === 'admin') setUser({ ...user, email: normalizedEmail });
    notify('Administrator credentials updated. Previous credentials no longer work.');
    return { ok: true, message: 'Credentials updated.' };
  };
  const updateProfile = (profile: Partial<User>) => { if (user) setUser({ ...user, ...profile }); };
  const createOrder = (form: CheckoutForm) => {
    const subtotal = cartDetails(cart, products).subtotal;
    const coupon = coupons.find((item) => item.code === couponCode);
    const discount = cartDetails(cart, products, coupon).discount;
    const delivery = subtotal - discount >= settings.freeShippingThreshold ? 0 : form.division === 'Dhaka' ? settings.deliveryInside : settings.deliveryOutside;
    const order: Order = {
      id: `TMP-${Date.now().toString(36).slice(-6).toUpperCase()}`,
      date: new Date().toISOString(), demo: true, status: 'Pending', payment: form.payment,
      paymentReference: form.payment === 'Cash on Delivery' ? undefined : form.transactionId || 'DEMO-PAYMENT-NOT-PROCESSED',
      customer: { name: form.fullName, email: form.email, phone: form.phone }, userId: user?.id,
      address: { id: `address-${Date.now()}`, label: 'Delivery', fullName: form.fullName, phone: form.phone, division: form.division, district: form.district, area: form.area, address: form.address },
      items: cart.flatMap((item) => {
        const product = products.find((entry) => entry.id === item.productId);
        return product ? [{ productId: product.id, name: product.name, image: product.images[0], unitPrice: product.price, quantity: item.quantity, variation: `${item.color} / ${item.strap}` }] : [];
      }),
      subtotal, discount, delivery, total: subtotal - discount + delivery, coupon: couponCode || undefined,
    };
    setOrders([order, ...orders]);
    setProducts(products.map((product) => {
      const quantity = cart.filter((item) => item.productId === product.id).reduce((sum, item) => sum + item.quantity, 0);
      return quantity ? { ...product, stock: Math.max(0, product.stock - quantity) } : product;
    }));
    if (user) setUser({ ...user, addresses: [order.address, ...user.addresses.filter((address) => address.address !== order.address.address)] });
    setCart([]); setCouponCode('');
    return order;
  };
  const saveProduct = (product: Product) => {
    setProducts(products.some((item) => item.id === product.id) ? products.map((item) => item.id === product.id ? product : item) : [product, ...products]);
    notify(`${product.name} saved to the catalog.`);
  };
  const deleteProduct = (productId: string) => {
    setProducts(products.filter((item) => item.id !== productId));
    setCart(cart.filter((item) => item.productId !== productId));
    setWishlist(wishlist.filter((id) => id !== productId));
    setCompare(compare.filter((id) => id !== productId));
    notify('Product removed from the demo catalog.', 'info');
  };
  const addReview = (productId: string, review: Review) => {
    setProducts(products.map((product) => product.id === productId ? { ...product, reviews: [review, ...product.reviews], reviewCount: product.reviewCount + 1, rating: Number(((product.rating * product.reviewCount + review.rating) / (product.reviewCount + 1)).toFixed(1)) } : product));
    notify('Thank you. Your demo review is now visible.');
  };
  const deleteReview = (productId: string, reviewId: string) => {
    setProducts(products.map((product) => product.id === productId ? { ...product, reviews: product.reviews.filter((review) => review.id !== reviewId), reviewCount: Math.max(0, product.reviewCount - 1) } : product));
    notify('Review removed from the demo catalog.', 'info');
  };
  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(orders.map((order) => order.id === orderId ? { ...order, status } : order));
    notify(`${orderId} marked ${status.toLowerCase()}.`);
  };
  const saveCoupon = (coupon: Coupon) => {
    setCoupons(coupons.some((item) => item.code === coupon.code) ? coupons.map((item) => item.code === coupon.code ? coupon : item) : [coupon, ...coupons]);
    notify('Coupon saved.');
  };
  const addTaxonomy = (kind: 'category' | 'brand', name: string) => {
    const list = kind === 'category' ? customCategories : customBrands;
    const setList = kind === 'category' ? setCustomCategories : setCustomBrands;
    if (!name.trim() || list.some((item) => item.toLowerCase() === name.trim().toLowerCase())) return;
    setList([...list, name.trim()]); notify(`${name.trim()} added.`);
  };
  const removeTaxonomy = (kind: 'category' | 'brand', name: string) => {
    if (products.some((product) => kind === 'category' ? product.category === name : product.brand === name)) { notify('This item is in use and cannot be removed.', 'error'); return; }
    (kind === 'category' ? setCustomCategories : setCustomBrands)((kind === 'category' ? customCategories : customBrands).filter((item) => item !== name));
  };
  const resetDemo = () => {
    setProducts(initialProducts); setCart([]); setWishlist([]); setCompare([]); setRecentlyViewed([]);
    setOrders(seedOrders); setCoupons(defaultCoupons); setCouponCode(''); setUser(null); setSettings(defaultSettings); setAdminCredentials(defaultAdminCredentials);
    setCustomCategories([]); setCustomBrands([]); notify('All demonstration data has been reset.', 'info');
  };

  return <StoreContext.Provider value={{
    products, cart, wishlist, compare, recentlyViewed, orders, coupons, couponCode, user, settings, adminEmail: adminCredentials.email, adminIsDefault: adminCredentials.email === defaultAdminCredentials.email && adminCredentials.password === defaultAdminCredentials.password,
    customCategories, customBrands, quickView, setQuickView, addToCart,
    updateCartQuantity, removeFromCart: (key) => setCart(cart.filter((item) => item.key !== key)), clearCart: () => { setCart([]); setCouponCode(''); },
    toggleWishlist, toggleCompare,
    addRecentlyViewed: (id) => setRecentlyViewed([id, ...recentlyViewed.filter((item) => item !== id)].slice(0, 8)),
    applyCoupon, clearCoupon: () => setCouponCode(''), createOrder, login, updateAdminCredentials, logout: () => { setUser(null); notify('You have been signed out.', 'info'); }, updateProfile,
    saveProduct, deleteProduct, addReview, deleteReview, updateOrderStatus,
    updateSettings: (value, message = 'Store settings saved.') => { setSettings(value); notify(message); },
    saveCoupon, deleteCoupon: (code) => { setCoupons(coupons.filter((item) => item.code !== code)); if (couponCode === code) setCouponCode(''); },
    addTaxonomy, removeTaxonomy, resetDemo, notify,
  }}>{children}<ToastStack /></StoreContext.Provider>;
}
