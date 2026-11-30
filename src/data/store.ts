import type { Coupon, Order, Settings } from '../types';

export const defaultSettings: Settings = {
  brandName: 'TEMPO',
  logoUrl: '',
  faviconUrl: '/favicon.svg',
  siteTitle: 'TEMPO — Time, well chosen.',
  announcement: 'Complimentary delivery on orders over ৳10,000',
  freeShippingThreshold: 10000,
  deliveryInside: 80,
  deliveryOutside: 140,
  heroEyebrow: 'TIMELESS STYLE · FOR EVERY STORY',
  heroTitle: 'More Than\nJust Time',
  heroDescription: 'Discover a curated collection of watches that blend craftsmanship, style and performance for every moment in life.',
  heroProductId: 'p03',
  heroImageUrl: '',
  collectionEyebrow: 'THE MEN’S COLLECTION',
  collectionTitle: 'Crafted for What’s Next',
  collectionDescription: 'Precision, performance and timeless design for every journey.',
  collectionProductId: 'p11',
  contactEmail: 'hello@tempo-demo.com.bd',
  contactPhone: '+880 1712 345 678',
  contactAddress: 'House 42, Road 11, Banani, Dhaka 1213, Bangladesh',
};

export const defaultAdminCredentials = { email: 'admin@tempo.demo', password: 'tempo2026' };

export const defaultCoupons: Coupon[] = [
  { code: 'WELCOME10', type: 'percent', value: 10, minimum: 5000, active: true },
  { code: 'TEMPO500', type: 'fixed', value: 500, minimum: 8000, active: true },
  { code: 'TIMELESS15', type: 'percent', value: 15, minimum: 30000, active: true },
];

export const seedOrders: Order[] = [
  {
    id: 'TMP-261102', date: '2026-11-20T09:30:00.000Z', status: 'Pending', payment: 'Cash on Delivery', demo: true,
    customer: { name: 'Tanvir Ahmed', email: 'tanvir@example.com', phone: '01712345678' },
    address: { id: 'a1', label: 'Home', fullName: 'Tanvir Ahmed', phone: '01712345678', division: 'Dhaka', district: 'Dhaka', area: 'Dhanmondi', address: 'House 18, Road 7, Dhanmondi' },
    items: [{ productId: 'p01', name: 'Meridian Automatic', image: '/images/watch-01.jpg', unitPrice: 28900, quantity: 1, variation: 'Midnight / Leather' }],
    subtotal: 28900, discount: 0, delivery: 0, total: 28900,
  },
  {
    id: 'TMP-261098', userId: 'user-customer@tempo.demo', date: '2026-11-19T13:10:00.000Z', status: 'Shipped', payment: 'bKash', paymentReference: 'DEMO9XL2K1', demo: true,
    customer: { name: 'Maliha Karim', email: 'maliha@example.com', phone: '01812345678' },
    address: { id: 'a2', label: 'Home', fullName: 'Maliha Karim', phone: '01812345678', division: 'Dhaka', district: 'Dhaka', area: 'Uttara', address: 'Sector 11, Uttara' },
    items: [{ productId: 'p02', name: 'Aria Rose', image: '/images/watch-02.jpg', unitPrice: 16900, quantity: 1, variation: 'Rose Gold / Mesh' }],
    subtotal: 16900, discount: 1690, delivery: 0, total: 15210, coupon: 'WELCOME10',
  },
  {
    id: 'TMP-261087', date: '2026-11-16T08:45:00.000Z', status: 'Delivered', payment: 'Nagad', demo: true,
    customer: { name: 'Rashed Chowdhury', email: 'rashed@example.com', phone: '01912345678' },
    address: { id: 'a3', label: 'Office', fullName: 'Rashed Chowdhury', phone: '01912345678', division: 'Chattogram', district: 'Chattogram', area: 'GEC Circle', address: 'GEC Circle, Chattogram' },
    items: [{ productId: 'p06', name: 'Pulse S2', image: '/images/watch-06.jpg', unitPrice: 21900, quantity: 2, variation: 'Graphite / Sport Band' }],
    subtotal: 43800, discount: 0, delivery: 0, total: 43800,
  },
  {
    id: 'TMP-261076', date: '2026-11-12T15:00:00.000Z', status: 'Delivered', payment: 'Cash on Delivery', demo: true,
    customer: { name: 'Farhana Ali', email: 'farhana@example.com', phone: '01612345678' },
    address: { id: 'a4', label: 'Home', fullName: 'Farhana Ali', phone: '01612345678', division: 'Dhaka', district: 'Dhaka', area: 'Banani', address: 'Banani 11, Dhaka' },
    items: [{ productId: 'p03', name: 'Celeste Moonphase', image: '/images/watch-03.jpg', unitPrice: 74500, quantity: 1, variation: 'Silver / Leather' }],
    subtotal: 74500, discount: 11175, delivery: 0, total: 63325, coupon: 'TIMELESS15',
  },
  {
    id: 'TMP-261051', userId: 'user-customer@tempo.demo', date: '2026-11-07T11:25:00.000Z', status: 'Confirmed', payment: 'Rocket', demo: true,
    customer: { name: 'Imran Kabir', email: 'imran@example.com', phone: '01512345678' },
    address: { id: 'a5', label: 'Home', fullName: 'Imran Kabir', phone: '01512345678', division: 'Sylhet', district: 'Sylhet', area: 'Zindabazar', address: 'Zindabazar, Sylhet' },
    items: [{ productId: 'p08', name: 'Terra Field', image: '/images/watch-08.jpg', unitPrice: 13900, quantity: 1, variation: 'Olive / Canvas' }],
    subtotal: 13900, discount: 0, delivery: 0, total: 13900,
  },
];
