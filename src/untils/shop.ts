import type { CartItem, Coupon, Product } from '../types';

export const FREE_SHIPPING_THRESHOLD = 10000;
export const DHAKA_DELIVERY = 80;
export const OTHER_DELIVERY = 140;

export const cartSubtotal = (items: CartItem[], products: Product[]) =>
  items.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return sum + (product?.price ?? 0) * item.quantity;
  }, 0);

export const cartQuantity = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + item.quantity, 0);

export const couponDiscount = (coupon: Coupon | undefined, subtotal: number) => {
  if (!coupon?.active || subtotal < coupon.minimum) return 0;
  const discount = coupon.type === 'percent'
    ? subtotal * coupon.value / 100
    : coupon.value;
  return Math.min(subtotal, Math.round(discount));
};

export const deliveryCharge = (
  subtotalAfterDiscount: number,
  division = 'Dhaka',
  threshold = FREE_SHIPPING_THRESHOLD,
  rates = { inside: DHAKA_DELIVERY, outside: OTHER_DELIVERY },
) => subtotalAfterDiscount >= threshold ? 0 : division === 'Dhaka' ? rates.inside : rates.outside;

export const cartDetails = (
  items: CartItem[],
  products: Product[],
  coupon?: Coupon,
  division = 'Dhaka',
  threshold = FREE_SHIPPING_THRESHOLD,
  rates = { inside: DHAKA_DELIVERY, outside: OTHER_DELIVERY },
) => {
  const subtotal = cartSubtotal(items, products);
  const discount = couponDiscount(coupon, subtotal);
  const delivery = items.length ? deliveryCharge(subtotal - discount, division, threshold, rates) : 0;
  return { subtotal, discount, delivery, total: subtotal - discount + delivery };
};

export function filterAndSortProducts(
  products: Product[],
  filters: {
    search?: string;
    category?: string;
    brands?: string[];
    genders?: string[];
    colors?: string[];
    types?: string[];
    minPrice?: number;
    maxPrice?: number;
    inStock?: boolean;
    minRating?: number;
  },
  sort = 'featured',
) {
  const query = filters.search?.trim().toLowerCase() ?? '';
  const result = products.filter((product) => {
    const searchable = `${product.name} ${product.brand} ${product.category} ${product.type} ${product.description}`.toLowerCase();
    return (!query || searchable.includes(query))
      && (!filters.category || filters.category === 'All' || product.category === filters.category)
      && (!filters.brands?.length || filters.brands.includes(product.brand))
      && (!filters.genders?.length || filters.genders.includes(product.gender))
      && (!filters.colors?.length || product.colors.some((color) => filters.colors?.includes(color.name)))
      && (!filters.types?.length || filters.types.includes(product.type))
      && (filters.minPrice === undefined || product.price >= filters.minPrice)
      && (filters.maxPrice === undefined || product.price <= filters.maxPrice)
      && (!filters.inStock || product.stock > 0)
      && (!filters.minRating || product.rating >= filters.minRating);
  });

  return result.sort((a, b) => {
    switch (sort) {
      case 'price-low': return a.price - b.price;
      case 'price-high': return b.price - a.price;
      case 'newest': return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'rating': return b.rating - a.rating || b.reviewCount - a.reviewCount;
      case 'popularity': return b.popularity - a.popularity;
      default: return Number(b.featured) - Number(a.featured) || b.popularity - a.popularity;
    }
  });
}
