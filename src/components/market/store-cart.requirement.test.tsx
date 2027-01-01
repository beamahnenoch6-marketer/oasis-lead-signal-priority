// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AddToStoreCart, StoreCart, StoreCartProvider } from './store-cart';
import { PurchaseRequestDialog } from './purchase-request';
import { CartProvider, useCart } from '@/components/supermarket/cart';
const { submit } = vi.hoisted(() => ({ submit: vi.fn() }));
vi.mock('@tanstack/react-start', () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock('@/lib/store-cart.functions', () => ({ submitStoreCart: submit }));
vi.mock('@/lib/market-orders.functions', () => ({ submitPurchaseRequest: submit }));
vi.mock('@/lib/supermarket.functions', () => ({ submitSupermarketOrder: submit }));
vi.mock('@/lib/order-receipt', () => ({ downloadOrderReceipt: vi.fn() }));
afterEach(() => { cleanup(); vi.clearAllMocks(); window.localStorage.clear(); });
const product = { id: 'product-one', title: 'Leather bag', price: 100, currency: 'GHS', stock: 3 };
function open() {
  render(<QueryClientProvider client={new QueryClient()}><StoreCartProvider><AddToStoreCart handle="boutique" product={product} /><AddToStoreCart handle="boutique" product={{ ...product, id: 'product-two', title: 'Silk scarf', price: 50 }} /><StoreCart handle="boutique" /></StoreCartProvider></QueryClientProvider>);
}
describe('Buyers can add products to a cart and order from a store', () => {
  it('A buyer adds two products and submits both in one order', async () => {
    submit.mockResolvedValue({ ok: true, request_id: 'order-one' });
    open();
    fireEvent.click(screen.getAllByRole('button', { name: 'Add to cart' })[0]!);
    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    fireEvent.click(screen.getByRole('button', { name: 'View cart · 2 items' }));
    fireEvent.click(screen.getByRole('button', { name: 'Place order' }));
    await screen.findByText('Order sent to the seller');
    expect(submit.mock.calls[0]![0].data.items).toEqual([{ id: 'product-one', quantity: 1 }, { id: 'product-two', quantity: 1 }]);
    expect(screen.getByText('Request number: order-one')).toBeTruthy();
  });
  it('A buyer changes a product quantity and removes it from the cart', () => {
    open();
    fireEvent.click(screen.getAllByRole('button', { name: 'Add to cart' })[0]!);
    fireEvent.click(screen.getByRole('button', { name: 'View cart · 1 items' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add one Leather bag' }));
    expect(screen.getByText('2', { exact: true })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Remove Leather bag' }));
    expect(screen.getByText('Your cart is empty.')).toBeTruthy();
  });
  it('A buyer keeps the cart when the seller cannot accept the order', async () => {
    submit.mockResolvedValue({ ok: false, error: 'Product unavailable' });
    open();
    fireEvent.click(screen.getAllByRole('button', { name: 'Add to cart' })[0]!);
    fireEvent.click(screen.getByRole('button', { name: 'View cart · 1 items' }));
    fireEvent.click(screen.getByRole('button', { name: 'Place order' }));
    await screen.findByRole('alert');
    expect(screen.getByText('Leather bag')).toBeTruthy();
  });
});
describe('Buyer name, email and phone are optional when ordering', () => {
  it('A buyer submits a supermarket order with name, email and phone left empty', async () => {
    submit.mockResolvedValue({ ok: true, order_id: 'supermarket-order' });
    function Shopping() {
      const cart = useCart();
      return <button onClick={() => { cart.add({ id: 'product-one', name: 'Leather bag', price: 100, currency: 'GHS', stock: 3, image_url: null }); cart.setOpen(true); }}>Choose product</button>;
    }
    render(<CartProvider><Shopping /></CartProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Choose product' }));
    for (const label of ['Your name (optional)', 'Email (optional)', 'Phone (optional)']) expect((screen.getByLabelText(label) as HTMLInputElement).required).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: /Checkout/ }));
    await screen.findByText('supermarket-order');
    expect(submit.mock.calls[0]![0].data).toMatchObject({ customer_name: '', email: '', phone: '' });
  });
  it('A buyer submits a cart with name, email and phone left empty', async () => {
    submit.mockResolvedValue({ ok: true, request_id: 'order-two' });
    open();
    fireEvent.click(screen.getAllByRole('button', { name: 'Add to cart' })[0]!);
    fireEvent.click(screen.getByRole('button', { name: 'View cart · 1 items' }));
    for (const label of ['Your name (optional)', 'Email (optional)', 'Phone (optional)']) expect((screen.getByLabelText(label) as HTMLInputElement).required).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Place order' }));
    await waitFor(() => expect(submit).toHaveBeenCalled());
    expect(submit.mock.calls[0]![0].data).toMatchObject({ buyer_name: '', email: '', phone: '' });
  });
  it('A buyer submits a single product request with name, email and phone left empty', async () => {
    submit.mockResolvedValue({ ok: true, request_id: 'single-order' });
    render(<PurchaseRequestDialog handle="boutique" target={{ ...product, kind: 'product' }} onClose={() => {}} />);
    for (const label of ['Your name (optional)', 'Email (optional)', 'Phone (optional)']) expect((screen.getByLabelText(label) as HTMLInputElement).required).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Send purchase request' }));
    await screen.findByText('Request number: single-order');
    expect(submit.mock.calls[0]![0].data).toMatchObject({ buyer_name: '', email: '', phone: '' });
  });
});