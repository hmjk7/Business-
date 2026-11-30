import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { StoreProvider } from '../context/StoreProvider';
import { useStore, type StoreContextValue } from '../context/storeContext';
import Checkout from '../pages/Checkout';
import Header from '../components/Header';
import ProductCard from '../components/ProductCard';
import { initialProducts } from '../data/products';

let store: StoreContextValue;
function Capture() { store = useStore(); return null; }
function CheckoutHarness() { return <StoreProvider><MemoryRouter><Capture /><Checkout /></MemoryRouter></StoreProvider>; }

describe('customer interface workflows', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => { cleanup(); localStorage.clear(); });

  it('shows field-level errors when checkout is incomplete', async () => {
    render(<CheckoutHarness />);
    act(() => { store.addToCart('p01'); });
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Place demo order/i }));
    expect(screen.getByText('Enter the recipient’s full name.')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid Bangladeshi mobile number.')).toBeInTheDocument();
    expect(screen.getByText('Select your district.')).toBeInTheDocument();
    expect(screen.getByText(/Please confirm the demonstration/)).toBeInTheDocument();
  });

  it('submits a valid cash-on-delivery demo order', async () => {
    render(<CheckoutHarness />);
    act(() => { store.addToCart('p01', 1); });
    const orderCount = store.orders.length;
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Full name'), 'Amina Rahman');
    await user.type(screen.getByLabelText('Phone number'), '01712345678');
    await user.type(screen.getByLabelText('Email address'), 'amina@example.com');
    await user.selectOptions(screen.getByLabelText('District'), 'Dhaka');
    await user.type(screen.getByLabelText('Area / locality'), 'Banani');
    await user.type(screen.getByLabelText('Complete delivery address'), 'House 12, Road 9, Banani');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /Place demo order/i }));
    expect(store.orders.length).toBe(orderCount + 1);
    expect(store.orders[0].customer.name).toBe('Amina Rahman');
    expect(store.orders[0].payment).toBe('Cash on Delivery');
    expect(store.orders[0].total).toBe(28900);
    expect(store.cart).toHaveLength(0);
  });

  it('opens mobile navigation and returns relevant search suggestions', async () => {
    render(<StoreProvider><MemoryRouter><Header /></MemoryRouter></StoreProvider>);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    expect(document.querySelector('.mobile-drawer')).toHaveClass('open');
    await user.click(screen.getByRole('button', { name: 'Close navigation' }));
    await user.click(screen.getByRole('button', { name: /^Search$/ }));
    const input = screen.getByRole('textbox', { name: 'Search products' });
    fireEvent.change(input, { target: { value: 'Pulse' } });
    expect(screen.getByRole('link', { name: /Pulse S2/ })).toHaveAttribute('href', '/product/p06');
  });

  it('preserves every action on the redesigned editorial product card', async () => {
    const product = initialProducts[0];
    render(<StoreProvider><MemoryRouter><Capture /><ProductCard product={product} /></MemoryRouter></StoreProvider>);
    const user = userEvent.setup();
    const wishlistButton = screen.getByRole('button', { name: `Save ${product.name} to wishlist` });
    await user.click(wishlistButton);
    expect(store.wishlist).toContain(product.id);
    expect(wishlistButton).toHaveAttribute('aria-pressed', 'true');
    const compareButton = screen.getByRole('button', { name: `Compare ${product.name}` });
    await user.click(compareButton);
    expect(store.compare).toContain(product.id);
    expect(compareButton).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Quick view' }));
    expect(store.quickView?.id).toBe(product.id);
    await user.click(screen.getByRole('button', { name: `Add ${product.name} to bag` }));
    expect(store.cart).toHaveLength(1);
    expect(store.cart[0]).toMatchObject({ productId: product.id, quantity: 1 });
    expect(document.querySelector('.product-rating-price')).toBeInTheDocument();
  });

  it('allows selecting a watch finish swatch directly on the product card', async () => {
    const product = initialProducts[0];
    render(<StoreProvider><MemoryRouter><Capture /><ProductCard product={product} /></MemoryRouter></StoreProvider>);
    const user = userEvent.setup();
    const secondColor = product.colors[1];
    const swatchButton = screen.getByRole('button', { name: `Select ${secondColor.name} finish for ${product.name}` });
    await user.click(swatchButton);
    expect(swatchButton).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: `Add ${product.name} to bag` }));
    expect(store.cart[0]).toMatchObject({ productId: product.id, color: secondColor.name });
  });
});
