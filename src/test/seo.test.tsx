import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

function getMeta(attr: 'name' | 'property', key: string): string | null {
  return document.head.querySelector(`meta[${attr}="${key}"]`)?.getAttribute('content') ?? null;
}

describe('dynamic OpenGraph and head metadata', () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = '';
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    document.head.innerHTML = '';
  });

  it('sets homepage OpenGraph and Twitter metadata from store settings', async () => {
    window.history.pushState({}, '', '/');
    await act(async () => { render(<App />); });
    await screen.findByText(/Find the Perfect Watch/i);

    expect(document.title).toBe('TEMPO — Time, well chosen.');
    expect(getMeta('property', 'og:type')).toBe('website');
    expect(getMeta('property', 'og:site_name')).toBe('TEMPO');
    expect(getMeta('property', 'og:title')).toBe('TEMPO — Time, well chosen.');
    expect(getMeta('property', 'og:description')).toContain('curated collection of watches');
    expect(getMeta('property', 'og:image')).toContain('/images/watch-03.jpg');
    expect(getMeta('name', 'twitter:card')).toBe('summary_large_image');
    expect(getMeta('name', 'twitter:image')).toContain('/images/watch-03.jpg');
    expect(document.head.querySelector('script#tempo-jsonld')?.textContent).toContain('"@type":"Store"');
  });

  it('updates og:title, og:description, og:image, and Product JSON-LD for product detail pages', async () => {
    window.history.pushState({}, '', '/product/p06');
    await act(async () => { render(<App />); });
    await screen.findAllByText(/Your day, clearly in view/i);

    expect(document.title).toContain('Pulse S2');
    expect(getMeta('property', 'og:type')).toBe('product');
    expect(getMeta('property', 'og:title')).toContain('Pulse S2');
    expect(getMeta('property', 'og:description')).toContain('Your day, clearly in view');
    expect(getMeta('property', 'og:image')).toContain('/images/watch-06.jpg');
    expect(getMeta('name', 'twitter:title')).toContain('Pulse S2');
    expect(getMeta('name', 'twitter:image')).toContain('/images/watch-06.jpg');
    const jsonLd = document.head.querySelector('script#tempo-jsonld')?.textContent ?? '';
    expect(jsonLd).toContain('"@type":"Product"');
    expect(jsonLd).toContain('"priceCurrency":"BDT"');
  });

  it('updates OpenGraph tags dynamically for filtered shop categories', async () => {
    window.history.pushState({}, '', '/shop?category=Luxury');
    await act(async () => { render(<App />); });
    await screen.findByText(/Luxury watches\./i);

    expect(getMeta('property', 'og:title')).toBe('Luxury Watches | TEMPO');
    expect(getMeta('property', 'og:description')).toContain('luxury watches');
    expect(getMeta('property', 'og:image')).toContain('/images/watch-');
    expect(getMeta('property', 'og:url')).toContain('/shop?category=Luxury');
  });
});
