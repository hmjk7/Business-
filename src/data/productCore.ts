import type { Gender, WatchCategory } from '../types';

export type ProductSeed = {
  id: string; name: string; brand: string; category: WatchCategory; type: string; gender: Gender;
  price: number; originalPrice?: number; stock: number; rating: number; reviewCount: number;
  image: number; description: string; colors?: string[]; straps?: string[]; specs?: Record<string, string>;
  featured?: boolean; isNew?: boolean; best?: boolean; createdAt?: string; popularity?: number;
};

export const colorMap: Record<string, string> = {
  Midnight: '#182334', Black: '#191919', Silver: '#c7c9cb', 'Rose Gold': '#bd8b7a',
  Gold: '#c9a96e', Brown: '#694a35', White: '#eeede8', Blue: '#3c5878',
  Olive: '#6c7153', Graphite: '#464a4f', Green: '#345a4b', Burgundy: '#6d313d',
  Pink: '#d7a9ab', Ivory: '#e8decb', Orange: '#d7793e',
};

export const smartSpecs = {
  'Display type': 'AMOLED, always-on', 'Screen size': '1.43 inches', 'Battery life': 'Up to 10 days',
  Connectivity: 'Bluetooth 5.3', 'Water resistance': '5 ATM',
  'Health & fitness': 'Heart rate, SpO₂, sleep, steps and workout tracking',
  Compatibility: 'Android 9+ and iOS 14+',
};
export const analogSpecs = {
  Movement: 'Japanese quartz', 'Case material': '316L stainless steel', 'Strap material': 'Genuine leather',
  'Dial colour': 'Midnight', 'Case diameter': '40 mm', 'Water resistance': '5 ATM',
  Glass: 'Sapphire-coated mineral', Warranty: '2-year service warranty',
};
