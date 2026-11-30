import type { Product, Settings } from '../types';

export interface SeoMetadata {
  title: string;
  description: string;
  image: string;
  imageAlt?: string;
  type?: 'website' | 'product';
  siteName: string;
  url?: string;
  jsonLd?: Record<string, unknown>;
}

const DEFAULT_OG_IMAGE = '/images/watch-03.jpg';

export function toAbsoluteUrl(path: string): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path) || path.startsWith('data:')) return path;
  if (typeof window === 'undefined') return path;
  const origin = window.location.origin && window.location.origin !== 'null' ? window.location.origin : '';
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return origin ? `${origin}${normalized}` : normalized;
}

export function getCanonicalUrl(): string {
  if (typeof window === 'undefined') return '/';
  const origin = window.location.origin && window.location.origin !== 'null' ? window.location.origin : '';
  const pathWithSearch = `${window.location.pathname}${window.location.search}`;
  return origin ? `${origin}${pathWithSearch}` : pathWithSearch || '/';
}

function summarizeText(text: string, maxLength = 158): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let meta = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attr, key);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

function upsertLinkTag(rel: string, href: string): void {
  let link = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(id: string, data?: Record<string, unknown>): void {
  const existing = document.head.querySelector(`script#${id}[type="application/ld+json"]`);
  if (!data) {
    existing?.remove();
    return;
  }
  const script = (existing as HTMLScriptElement | null) ?? document.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(script);
}

export function applySeoMetadata(metadata: SeoMetadata): void {
  if (typeof document === 'undefined') return;

  const absoluteImage = toAbsoluteUrl(metadata.image || DEFAULT_OG_IMAGE);
  const canonicalUrl = metadata.url || getCanonicalUrl();
  const ogType = metadata.type ?? 'website';

  document.title = metadata.title;

  upsertMetaTag('name', 'description', metadata.description);

  upsertMetaTag('property', 'og:type', ogType);
  upsertMetaTag('property', 'og:site_name', metadata.siteName);
  upsertMetaTag('property', 'og:title', metadata.title);
  upsertMetaTag('property', 'og:description', metadata.description);
  upsertMetaTag('property', 'og:image', absoluteImage);
  if (metadata.imageAlt) {
    upsertMetaTag('property', 'og:image:alt', metadata.imageAlt);
  }
  upsertMetaTag('property', 'og:url', canonicalUrl);

  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', metadata.title);
  upsertMetaTag('name', 'twitter:description', metadata.description);
  upsertMetaTag('name', 'twitter:image', absoluteImage);

  upsertLinkTag('canonical', canonicalUrl);
  upsertJsonLd('tempo-jsonld', metadata.jsonLd);
}

export function resolveStorefrontSeo(
  pathname: string,
  search: string,
  products: Product[],
  settings: Settings,
): SeoMetadata {
  const brand = settings.brandName || 'TEMPO';
  const siteName = brand;
  const canonicalUrl = getCanonicalUrl();
  const defaultDescription = summarizeText(
    settings.heroDescription ||
      `${brand} — considered watches for every chapter. Discover smart, classic, luxury, sports, and vintage timepieces in Bangladesh.`,
  );

  if (pathname === '/') {
    const heroProduct = products.find((item) => item.id === settings.heroProductId) ?? products.find((item) => item.id === 'p03') ?? products[0];
    const customHeroImage = settings.heroImageUrl?.trim();
    const heroImage = (customHeroImage && !customHeroImage.startsWith('data:') ? customHeroImage : '') || heroProduct?.images[0] || DEFAULT_OG_IMAGE;
    return {
      title: settings.siteTitle,
      description: defaultDescription,
      image: heroImage,
      imageAlt: heroProduct ? `${heroProduct.name} luxury timepiece by ${brand}` : `${brand} curated timepieces`,
      type: 'website',
      siteName,
      url: canonicalUrl,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Store',
        name: brand,
        description: defaultDescription,
        url: canonicalUrl,
        image: toAbsoluteUrl(heroImage),
      },
    };
  }

  if (pathname === '/shop') {
    const params = new URLSearchParams(search);
    const category = params.get('category');
    const gender = params.get('gender');
    const query = params.get('search');
    const matchingProduct = products.find((item) => {
      if (category && category !== 'All' && item.category !== category) return false;
      if (gender && item.gender !== gender) return false;
      if (query && !item.name.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    }) ?? products[0];

    let title = `Shop | ${brand}`;
    let description = `Explore curated smart, classic, luxury, vintage, sports, and couple watches from ${brand} with delivery across Bangladesh.`;

    if (category && category !== 'All') {
      title = `${category} Watches | ${brand}`;
      description = `Browse ${category.toLowerCase()} watches curated by ${brand}—balanced proportions, honest materials, and nationwide delivery.`;
    } else if (gender) {
      title = `${gender}'s Watches | ${brand}`;
      description = `Discover ${gender.toLowerCase()}’s watches selected by ${brand} for everyday wear, work, and memorable occasions.`;
    } else if (query) {
      title = `Search "${query}" | ${brand}`;
      description = `Search results for "${query}" across the ${brand} watch collection.`;
    }

    return {
      title,
      description: summarizeText(description),
      image: matchingProduct?.images[0] ?? '/images/watch-01.jpg',
      imageAlt: matchingProduct ? `${matchingProduct.name} from ${brand}` : `${brand} watch collection`,
      type: 'website',
      siteName,
      url: canonicalUrl,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: title,
        description: summarizeText(description),
        url: canonicalUrl,
      },
    };
  }

  const productMatch = pathname.match(/^\/product\/([^/]+)$/);
  if (productMatch) {
    const productId = decodeURIComponent(productMatch[1]);
    const product = products.find((item) => item.id === productId);
    if (product) {
      const productImage = product.images[0] || DEFAULT_OG_IMAGE;
      const productDescription = summarizeText(product.description || `${product.name} by ${product.brand} — ${product.type} curated by ${brand}.`);
      return {
        title: `${product.name} — ${product.brand} | ${brand}`,
        description: productDescription,
        image: productImage,
        imageAlt: `${product.name} by ${product.brand}`,
        type: 'product',
        siteName,
        url: canonicalUrl,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description: productDescription,
          image: product.images.map(toAbsoluteUrl),
          sku: product.id,
          brand: {
            '@type': 'Brand',
            name: product.brand,
          },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'BDT',
            price: String(product.price),
            availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            url: canonicalUrl,
          },
          ...(product.reviewCount > 0
            ? {
                aggregateRating: {
                  '@type': 'AggregateRating',
                  ratingValue: String(product.rating),
                  reviewCount: String(product.reviewCount),
                },
              }
            : {}),
        },
      };
    }

    return {
      title: `Timepiece Not Found | ${brand}`,
      description: `This watch is no longer available in the ${brand} collection. Explore our curated watches instead.`,
      image: DEFAULT_OG_IMAGE,
      imageAlt: `${brand} curated watches`,
      type: 'website',
      siteName,
      url: canonicalUrl,
    };
  }

  const orderMatch = pathname.match(/^\/order\/([^/]+)$/);
  if (orderMatch) {
    const orderId = decodeURIComponent(orderMatch[1]);
    return {
      title: `Order ${orderId} | ${brand}`,
      description: `Order confirmation and delivery summary for ${orderId} at ${brand}.`,
      image: '/images/watch-01.jpg',
      imageAlt: `${brand} order confirmation`,
      type: 'website',
      siteName,
      url: canonicalUrl,
    };
  }

  const staticRoutes: Record<string, { title: string; description: string; image: string; imageAlt: string }> = {
    '/cart': {
      title: `Cart | ${brand}`,
      description: `Review your selected watches, apply promo codes, and proceed to checkout at ${brand}.`,
      image: '/images/watch-01.jpg',
      imageAlt: `${brand} shopping bag`,
    },
    '/checkout': {
      title: `Checkout | ${brand}`,
      description: `Complete your ${brand} watch order with Cash on Delivery, bKash, Nagad, Rocket, or card options across Bangladesh.`,
      image: '/images/watch-01.jpg',
      imageAlt: `${brand} checkout`,
    },
    '/wishlist': {
      title: `Wishlist | ${brand}`,
      description: `Revisit your saved watches and favourite timepieces curated at ${brand}.`,
      image: '/images/watch-02.jpg',
      imageAlt: `${brand} saved wishlist watches`,
    },
    '/compare': {
      title: `Compare Watches | ${brand}`,
      description: `Compare case dimensions, movements, water resistance, and pricing side by side at ${brand}.`,
      image: '/images/watch-03.jpg',
      imageAlt: `Compare timepieces at ${brand}`,
    },
    '/account': {
      title: `Account | ${brand}`,
      description: `Manage your ${brand} profile, saved delivery addresses, and watch order history.`,
      image: '/images/watch-01.jpg',
      imageAlt: `${brand} member account`,
    },
    '/about': {
      title: `Our Story | ${brand}`,
      description: `Independently curated in Dhaka—discover ${brand}’s philosophy of balanced proportions, honest materials, and enduring watches.`,
      image: '/images/watch-04.jpg',
      imageAlt: `Vintage-inspired mechanical watch from ${brand}`,
    },
    '/contact': {
      title: `Contact | ${brand}`,
      description: `Reach ${brand} specialists in Banani, Dhaka for watch sizing, strap care, and order support.`,
      image: '/images/watch-17.jpg',
      imageAlt: `${brand} watch care and client specialists`,
    },
    '/privacy': {
      title: `Privacy Policy | ${brand}`,
      description: `Read the ${brand} privacy policy covering browser storage, demo payments, and your data choices.`,
      image: DEFAULT_OG_IMAGE,
      imageAlt: `${brand} privacy policy`,
    },
    '/terms': {
      title: `Terms of Service | ${brand}`,
      description: `Review the ${brand} terms of service, catalog guidelines, and demonstration ordering terms.`,
      image: DEFAULT_OG_IMAGE,
      imageAlt: `${brand} terms of service`,
    },
  };

  const matchedStatic = staticRoutes[pathname];
  if (matchedStatic) {
    return {
      ...matchedStatic,
      description: summarizeText(matchedStatic.description),
      type: 'website',
      siteName,
      url: canonicalUrl,
    };
  }

  return {
    title: `Page Not Found | ${brand}`,
    description: defaultDescription,
    image: DEFAULT_OG_IMAGE,
    imageAlt: `${brand} curated watches`,
    type: 'website',
    siteName,
    url: canonicalUrl,
  };
}
