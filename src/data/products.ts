import type { Product } from '../types';
import { getImage } from '../utils/format';
import { analogSpecs, colorMap } from './productCore';
import { seedsOne } from './seedsOne';
import { seedsTwo } from './seedsTwo';
import { seedsThree } from './seedsThree';
import { seedsFour } from './seedsFour';

export const initialProducts: Product[] = [...seedsOne, ...seedsTwo, ...seedsThree, ...seedsFour].map((seed, index) => ({
  id: seed.id,
  name: seed.name,
  brand: seed.brand,
  category: seed.category,
  type: seed.type,
  gender: seed.gender,
  price: seed.price,
  originalPrice: seed.originalPrice,
  stock: seed.stock,
  rating: seed.rating,
  reviewCount: seed.reviewCount,
  description: seed.description,
  images: [getImage(`watch-${String(seed.image).padStart(2, '0')}`), getImage(`watch-${String((seed.image % 24) + 1).padStart(2, '0')}`), getImage(`watch-${String(((seed.image + 5) % 24) + 1).padStart(2, '0')}`)],
  sku: `TMP-${seed.brand.slice(0, 2).toUpperCase()}-${String(index + 1).padStart(3, '0')}`,
  colors: (seed.colors ?? ['Midnight', 'Brown', 'Silver']).map((name) => ({ name, hex: colorMap[name] ?? '#777777' })),
  straps: seed.straps ?? ['Leather', 'Steel Bracelet'],
  specs: seed.specs ?? analogSpecs,
  features: ['Thoughtfully finished case and dial', 'Comfort-fit interchangeable strap', 'Quality checked before dispatch', 'Presentation box and care guide included'],
  reviews: [
    { id: `${seed.id}-r1`, author: ['Nafis Rahman', 'Sadia Islam', 'Arif Hossain'][index % 3], rating: Math.round(seed.rating), date: '2026-10-18', title: 'A considered purchase', comment: 'Beautiful finishing and comfortable on the wrist. It arrived carefully packed and matched the description perfectly.', verified: true },
    ...(index % 3 === 0 ? [{ id: `${seed.id}-r2`, author: 'Maliha Karim', rating: 4, date: '2026-09-02', title: 'Lovely details', comment: 'The proportions are excellent and the strap feels very comfortable. A pleasure to wear.', verified: true }] : []),
  ],
  featured: seed.featured ?? false,
  newArrival: seed.isNew ?? false,
  bestSeller: seed.best ?? false,
  createdAt: seed.createdAt ?? '2026-06-01',
  popularity: seed.popularity ?? 70,
}));

export const categories = [
  { name: 'Smart', label: 'Smart Watches', image: getImage('watch-06'), subtitle: 'Connected, considered' },
  { name: 'Classic', label: 'Classic Watches', image: getImage('watch-02'), subtitle: 'Everyday elegance' },
  { name: 'Luxury', label: 'Luxury Watches', image: getImage('watch-03'), subtitle: 'Exceptional craft' },
  { name: 'Vintage', label: 'Vintage Watches', image: getImage('watch-04'), subtitle: 'Stories, reimagined' },
  { name: 'Sports', label: 'Sports Watches', image: getImage('watch-24'), subtitle: 'Made to move' },
  { name: 'Couple', label: 'Couple Watches', image: getImage('watch-17'), subtitle: 'Better together' },
];
