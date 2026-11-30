import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

const routes: [string, RegExp][] = [
  ['/', /Find the Perfect Watch/i],
  ['/shop', /Find your next timepiece/i],
  ['/product/p06', /Your day, clearly in view/i],
  ['/cart', /Your bag is waiting/i],
  ['/checkout', /There’s nothing to check out/i],
  ['/wishlist', /Keep an eye on something/i],
  ['/compare', /See the details side by side/i],
  ['/account', /Welcome back/i],
  ['/about', /Born from a simple frustration/i],
  ['/contact', /How can we help/i],
  ['/privacy', /Information stored by this demonstration/i],
  ['/terms', /Demonstration use/i],
  ['/order/TMP-261102', /DEMO ORDER DETAILS/i],
  ['/not-a-real-page', /Time took a different turn/i],
];

describe('complete application route smoke tests', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });
  it.each(routes)('renders %s without runtime errors', async (path, content) => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    window.history.pushState({}, '', path);
    await act(async () => { render(<App />); });
    expect((await screen.findAllByText(content, undefined, { timeout: 5000 })).length).toBeGreaterThan(0);
    expect(errors).not.toHaveBeenCalled();
  });

  it('renders the reference-led gallery, working gender links and readable watch stories', async () => {
    window.history.pushState({}, '', '/');
    await act(async () => { render(<App />); });
    expect(await screen.findByText(/Our Bestsellers/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Men's Watches Quiet confidence/i })).toHaveAttribute('href', '/shop?gender=Men');
    expect(screen.getByRole('link', { name: /Women's Watches Refined in every detail/i })).toHaveAttribute('href', '/shop?gender=Women');
    expect(screen.getByText(/Time Inspires Great Stories/i)).toBeInTheDocument();
    const storyButtons = screen.getAllByRole('button', { name: /Read story/i });
    expect(storyButtons).toHaveLength(3);
    fireEvent.click(storyButtons[0]);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Begin with your routine, not a trend/i)).toBeInTheDocument();
  });

  it('applies gender query parameters to the product collection', async () => {
    window.history.pushState({}, '', '/shop?gender=Women');
    await act(async () => { render(<App />); });
    await screen.findAllByText('Aria Rose');
    const productNames = Array.from(document.querySelectorAll('.shop-products .product-name')).map((element) => element.textContent);
    expect(productNames).toContain('Aria Rose');
    expect(productNames).not.toContain('Meridian Automatic');
  });

  it('keeps administrator authentication exclusive to the dedicated admin route', async () => {
    window.history.pushState({}, '', '/account');
    await act(async () => { render(<App />); });
    expect(await screen.findByText(/Welcome back/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /administrator demo credentials/i })).not.toBeInTheDocument();
    expect(screen.queryByDisplayValue('admin@tempo.demo')).not.toBeInTheDocument();
    expect(screen.queryByText(/Administrator sign in/i)).not.toBeInTheDocument();
    cleanup();

    window.history.pushState({}, '', '/admin');
    await act(async () => { render(<App />); });
    expect(await screen.findByText(/Administrator sign in/i, undefined, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByDisplayValue('admin@tempo.demo')).toBeInTheDocument();
  });

  it('renders the role-gated admin overview without runtime errors', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    localStorage.setItem('tempo-user', JSON.stringify({ id: 'admin', name: 'Store Administrator', email: 'admin@tempo.demo', role: 'admin', addresses: [] }));
    window.history.pushState({}, '', '/admin');
    await act(async () => { render(<App />); });
    expect(await screen.findByText(/Good afternoon, Admin/i, undefined, { timeout: 5000 })).toBeInTheDocument();
    expect(await screen.findByText(/Revenue analytics/i, undefined, { timeout: 5000 })).toBeInTheDocument();
    expect(errors).not.toHaveBeenCalled();
  });

  it('renders every admin management section without runtime errors', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    localStorage.setItem('tempo-user', JSON.stringify({ id: 'admin', name: 'Store Administrator', email: 'admin@tempo.demo', role: 'admin', addresses: [] }));
    const sections: [string, RegExp][] = [
      ['products', /Product management/i],
      ['orders', /Order management/i],
      ['customers', /Customer management/i],
      ['inventory', /Inventory management/i],
      ['reviews', /Review management/i],
      ['catalog', /Category management/i],
      ['coupons', /Coupons & promotions/i],
      ['content', /Announcement bar/i],
      ['brand', /Brand & media/i],
      ['security', /Security & credentials/i],
      ['settings', /Delivery & currency/i],
    ];
    for (const [section, heading] of sections) {
      window.history.pushState({}, '', `/admin?section=${section}`);
      await act(async () => { render(<App />); });
      expect(await screen.findByRole('heading', { name: heading, level: 2 }, { timeout: 5000 })).toBeInTheDocument();
      cleanup();
    }
    expect(errors).not.toHaveBeenCalled();
  });

  it('saves website name and browser title through the Brand & Media admin form', async () => {
    localStorage.setItem('tempo-user', JSON.stringify({ id: 'admin', name: 'Store Administrator', email: 'admin@tempo.demo', role: 'admin', addresses: [] }));
    window.history.pushState({}, '', '/admin?section=brand');
    await act(async () => { render(<App />); });
    fireEvent.change(await screen.findByLabelText(/^Website name/i), { target: { value: 'AUREL' } });
    fireEvent.change(screen.getByLabelText(/^Browser title/i), { target: { value: 'AUREL — Modern timepieces' } });
    fireEvent.click(screen.getByRole('button', { name: /Save brand identity/i }));
    expect(await screen.findByText(/Brand identity saved across the storefront/i)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('tempo-settings')!).brandName).toBe('AUREL');
    expect(document.title).toBe('Brand & Media | AUREL Admin');
  });

  it('updates the storefront hero spotlight watch and cover image from Homepage content admin', async () => {
    localStorage.setItem('tempo-user', JSON.stringify({ id: 'admin', name: 'Store Administrator', email: 'admin@tempo.demo', role: 'admin', addresses: [] }));
    window.history.pushState({}, '', '/admin?section=content');
    await act(async () => { render(<App />); });
    fireEvent.change(await screen.findByLabelText(/Hero spotlight timepiece/i), { target: { value: 'p01' } });
    fireEvent.change(screen.getByLabelText(/Hero cover background image URL/i), { target: { value: '/images/watch-01.jpg' } });
    fireEvent.click(screen.getByRole('button', { name: /Save homepage content/i }));
    expect(await screen.findByText(/Store settings saved/i)).toBeInTheDocument();
    cleanup();

    window.history.pushState({}, '', '/');
    await act(async () => { render(<App />); });
    expect(await screen.findByLabelText(/Featured timepiece: Meridian Automatic/i)).toBeInTheDocument();
    expect(document.querySelector('.hero-cover-backdrop img')).toHaveAttribute('src', '/images/watch-01.jpg');
  });
});
