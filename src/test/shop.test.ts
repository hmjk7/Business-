import { describe, expect, it } from 'vitest';
import { initialProducts } from '../data/products';
import { cartDetails, cartQuantity, couponDiscount, deliveryCharge, filterAndSortProducts } from '../utils/shop';
import type { CartItem, Coupon } from '../types';

const items: CartItem[] = [{ key: 'one', productId: 'p01', quantity: 2, color: 'Black', strap: 'Leather' }];

describe('demonstration catalog integrity', () => {
  it('contains at least 24 unique, complete products', () => {
    expect(initialProducts).toHaveLength(28);
    expect(new Set(initialProducts.map((product) => product.id)).size).toBe(28);
    for (const product of initialProducts) {
      expect(product.price).toBeGreaterThan(0);
      expect(product.images.length).toBeGreaterThanOrEqual(2);
      expect(product.colors.length).toBeGreaterThan(0);
      expect(product.straps.length).toBeGreaterThan(0);
      expect(product.sku).toMatch(/^TMP-/);
    }
  });
  it('shows smartwatch specifications only on relevant products', () => {
    const smart = initialProducts.find((product) => product.id === 'p06')!;
    const classic = initialProducts.find((product) => product.id === 'p01')!;
    expect(smart.specs['Display type']).toContain('AMOLED');
    expect(smart.specs.Compatibility).toContain('Android');
    expect(classic.specs['Display type']).toBeUndefined();
    expect(classic.specs.Movement).toContain('automatic');
  });
});

describe('combined discovery filters and sorting', () => {
  it('finds products by name, brand and description', () => {
    expect(filterAndSortProducts(initialProducts, { search: 'pulse s2' }).map((product) => product.id)).toEqual(['p06']);
    expect(filterAndSortProducts(initialProducts, { search: 'moonphase' }).map((product) => product.id)).toEqual(['p03']);
  });
  it('combines category, brand, price, gender, availability and rating filters', () => {
    const result = filterAndSortProducts(initialProducts, { category: 'Smart', brands: ['Kinetic Lab'], genders: ['Unisex'], minPrice: 20000, maxPrice: 30000, inStock: true, minRating: 4.8 });
    expect(result.map((product) => product.id).sort()).toEqual(['p06', 'p13']);
  });
  it('combines colors and watch types', () => {
    const result = filterAndSortProducts(initialProducts, { colors: ['Orange'], types: ['Smartwatch'] });
    expect(result.every((product) => product.colors.some((color) => color.name === 'Orange') && product.type === 'Smartwatch')).toBe(true);
  });
  it('sorts by price, newest, rating and popularity', () => {
    const prices = filterAndSortProducts(initialProducts, {}, 'price-low').map((product) => product.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    const descending = filterAndSortProducts(initialProducts, {}, 'price-high').map((product) => product.price);
    expect(descending).toEqual([...descending].sort((a, b) => b - a));
    expect(filterAndSortProducts(initialProducts, {}, 'newest')[0].id).toBe('p22');
    expect(filterAndSortProducts(initialProducts, {}, 'popularity')[0].id).toBe('p06');
    const ratings = filterAndSortProducts(initialProducts, {}, 'rating').map((product) => product.rating);
    expect(ratings[0]).toBeGreaterThanOrEqual(ratings.at(-1)!);
  });
  it('excludes out-of-stock items only when requested', () => {
    expect(filterAndSortProducts(initialProducts, {}).some((product) => product.id === 'p19')).toBe(true);
    expect(filterAndSortProducts(initialProducts, { inStock: true }).some((product) => product.id === 'p19')).toBe(false);
  });
  it('returns an empty result for impossible filter combinations', () => {
    expect(filterAndSortProducts(initialProducts, { category: 'Kids', brands: ['Auren'] })).toEqual([]);
  });
});

describe('cart arithmetic and promotions', () => {
  it('calculates quantities, subtotals and free delivery', () => {
    expect(cartQuantity(items)).toBe(2);
    const totals = cartDetails(items, initialProducts);
    expect(totals).toEqual({ subtotal: 57800, discount: 0, delivery: 0, total: 57800 });
  });
  it('applies percentage and minimum-order coupons correctly', () => {
    const welcome = initialProductsCoupon('WELCOME10');
    expect(couponDiscount(welcome, 57800)).toBe(5780);
    expect(couponDiscount(welcome, 4000)).toBe(0);
  });
  it('ignores inactive coupons and caps fixed discounts at subtotal', () => {
    expect(couponDiscount({ code: 'OFF', type: 'percent', value: 20, minimum: 0, active: false }, 10000)).toBe(0);
    expect(couponDiscount({ code: 'BIG', type: 'fixed', value: 9000, minimum: 0, active: true }, 5000)).toBe(5000);
  });
  it('uses regional delivery and the discounted free-shipping threshold', () => {
    expect(deliveryCharge(9000, 'Dhaka')).toBe(80);
    expect(deliveryCharge(9000, 'Sylhet')).toBe(140);
    expect(deliveryCharge(10000, 'Sylhet')).toBe(0);
  });
  it('combines coupon and regional delivery in final total', () => {
    const smallCart: CartItem[] = [{ key: 'small', productId: 'p09', quantity: 1, color: 'Black', strap: 'Resin' }];
    const totals = cartDetails(smallCart, initialProducts, initialProductsCoupon('TEMPO500'), 'Sylhet');
    expect(totals).toEqual({ subtotal: 6900, discount: 0, delivery: 140, total: 7040 });
  });
});

function initialProductsCoupon(code: string): Coupon {
  const coupons: Coupon[] = [
    { code: 'WELCOME10', type: 'percent', value: 10, minimum: 5000, active: true },
    { code: 'TEMPO500', type: 'fixed', value: 500, minimum: 8000, active: true },
  ];
  return coupons.find((coupon) => coupon.code === code)!;
}
