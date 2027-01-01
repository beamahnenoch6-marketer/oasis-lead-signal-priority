import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

export const submitStoreCart = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => z.object({
    handle: z.string().min(1).max(40),
    buyer_name: z.string().trim().max(120).optional().default(''),
    email: z.string().trim().email().max(200).or(z.literal('')).optional().default(''),
    phone: z.string().trim().max(60).optional().default(''),
    message: z.string().trim().max(1500).optional().default(''),
    items: z.array(z.object({ id: z.string().uuid(), quantity: z.number().int().min(1).max(999) })).min(1).max(60),
  }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin: db } = await import('@/integrations/supabase/client.server');
    const { data: store } = await db.from('storefronts').select('id, user_id, handle, display_name').eq('handle', data.handle.toLowerCase()).eq('published', true).maybeSingle();
    if (!store) return { ok: false, error: 'This storefront is not available.' };
    const ids = data.items.map(item => item.id);
    if (new Set(ids).size !== ids.length) return { ok: false, error: 'Each product must appear once in your cart.' };
    const { data: products, error } = await db.from('store_services').select('id, title, price, currency, stock, available_today').eq('store_id', store.id).eq('active', true).eq('kind', 'product').in('id', ids);
    if (error || !products || products.length !== ids.length) return { ok: false, error: 'A product is no longer available. Update your cart.' };
    const items = data.items.map(line => {
      const product = products.find(product => product.id === line.id)!;
      return { ...product, quantity: line.quantity, unit_price: Number(product.price), total: Number(product.price) * line.quantity };
    });
    if (items.some(item => item.available_today === false || (item.stock != null && item.quantity > item.stock))) return { ok: false, error: 'A product has insufficient stock or is unavailable today. Update your cart.' };
    if (new Set(items.map(item => item.currency)).size !== 1) return { ok: false, error: 'Please order products with the same currency together.' };
    const total = items.reduce((sum, item) => sum + item.total, 0);
    const summary = items.map(item => `${item.quantity} × ${item.title}`).join(', ');
    const { data: row, error: saveError } = await db.from('leads').insert({
      contact_name: data.buyer_name || null, email: data.email || null, phone: data.phone || null,
      channel: 'Marketplace', source: `market:${store.handle}`, status: 'captured',
      owner_user_id: store.user_id, store_id: store.id, routed_to: `store:${store.handle}`,
      payload: { request_type: 'purchase_request', store_handle: store.handle, store_name: store.display_name,
        listing_title: summary, listing_kind: 'product', quantity: items.reduce((sum, item) => sum + item.quantity, 0),
        items, total, currency: items[0]!.currency, message: data.message, description: summary } as never,
    }).select('id').single();
    if (saveError || !row) return { ok: false, error: 'Could not place your order. Your cart has been kept.' };
    return { ok: true, request_id: row.id, total };
  });