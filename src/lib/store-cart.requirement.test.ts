import { beforeEach, describe, expect, it, vi } from 'vitest';
const { state } = vi.hoisted(() => ({ state: { products: [] as Record<string, unknown>[], saved: null as Record<string, unknown> | null } }));
vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => {
    let validate = (data: unknown): unknown => data;
    const builder = { middleware: () => builder, inputValidator: (fn: typeof validate) => { validate = fn; return builder; }, handler: (fn: (ctx: { data: unknown }) => unknown) => ({ data }: { data: unknown }) => fn({ data: validate(data) }) };
    return builder;
  },
}));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: {
  from: (table: string) => {
    const query = { select: () => query, eq: () => query, in: () => Promise.resolve({ data: state.products }),
      maybeSingle: () => Promise.resolve({ data: { id: 'store-one', user_id: 'seller-one', handle: 'boutique', display_name: 'Boutique' } }),
      insert: (value: Record<string, unknown>) => { state.saved = value; return query; }, single: () => Promise.resolve({ data: { id: 'order-one' } }) };
    return table === 'storefronts' || table === 'store_services' || table === 'leads' ? query : query;
  },
} }));
import { submitStoreCart } from './store-cart.functions';
const id = '11111111-1111-4111-8111-111111111111';
beforeEach(() => { state.saved = null; state.products = [{ id, title: 'Leather bag', price: 100, currency: 'GHS', stock: 3, available_today: true }]; });
describe('Buyers can add products to a cart and order from a store', () => {
  it('A buyer orders two units at the seller’s stored price', async () => {
    const result = await submitStoreCart({ data: { handle: 'boutique', items: [{ id, quantity: 2 }] } });
    expect(result.ok).toBe(true);
    expect(state.saved?.['payload']).toMatchObject({ total: 200, items: [expect.objectContaining({ quantity: 2, unit_price: 100 })] });
    expect(state.saved?.['owner_user_id']).toBe('seller-one');
  });
  it('A buyer cannot order more units than the seller has in stock', async () => {
    expect((await submitStoreCart({ data: { handle: 'boutique', items: [{ id, quantity: 4 }] } })).ok).toBe(false);
    expect(state.saved).toBeNull();
  });
  it('A buyer cannot submit an unavailable product', async () => {
    state.products = [];
    expect((await submitStoreCart({ data: { handle: 'boutique', items: [{ id, quantity: 1 }] } })).ok).toBe(false);
    expect(state.saved).toBeNull();
  });
});
describe('Buyer name, email and phone are optional when ordering', () => {
  it('A buyer places an order without providing any contact details', async () => {
    expect((await submitStoreCart({ data: { handle: 'boutique', items: [{ id, quantity: 1 }] } })).ok).toBe(true);
    expect(state.saved).toMatchObject({ contact_name: null, email: null, phone: null });
  });
  it('A buyer cannot provide an invalid email address', async () => {
    expect(() => submitStoreCart({ data: { handle: 'boutique', email: 'invalid', items: [{ id, quantity: 1 }] } })).toThrow();
  });
});