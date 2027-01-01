import { describe, expect, it, vi } from 'vitest';
vi.mock('@tanstack/react-start', () => ({ createServerFn: () => {
  let validate = (data: unknown): unknown => data;
  const builder = { middleware: () => builder, inputValidator: (fn: typeof validate) => { validate = fn; return builder; }, handler: (fn: (ctx: { data: unknown }) => unknown) => async ({ data }: { data: unknown }) => fn({ data: validate(data) }) };
  return builder;
} }));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
vi.mock('@/lib/engine.server', () => ({ buildLeadDispatchPayload: vi.fn(), toEnginePayload: vi.fn(), callEngine: vi.fn(), maskSensitive: vi.fn() }));
vi.mock('@/lib/supermarket-sheet.server', () => ({ listSheetProducts: async () => [] }));
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from: () => {
  const query = { select: () => query, eq: () => query, in: () => query, maybeSingle: async () => ({ data: null }), then: (resolve: (value: unknown) => unknown) => Promise.resolve({ data: [] }).then(resolve) };
  return query;
} } }));
import { submitPurchaseRequest } from './market-orders.functions';
import { submitSupermarketOrder } from './supermarket.functions';
const id = '11111111-1111-4111-8111-111111111111';
describe('Buyer name, email and phone are optional when ordering', () => {
  it('A buyer can submit a single product request without contact details and reach availability checking', async () => {
    expect(await submitPurchaseRequest({ data: { service_id: id, handle: 'boutique' } })).toEqual({ ok: false, error: 'This storefront is not available.' });
  });
  it('A buyer can submit a supermarket cart without contact details and reach availability checking', async () => {
    expect(await submitSupermarketOrder({ data: { items: [{ product_id: id, qty: 1 }] } })).toEqual({ ok: false, error: 'Those items are no longer available.' });
  });
});