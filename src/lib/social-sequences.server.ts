import type { SupabaseClient } from '@supabase/supabase-js';
import type { z } from 'zod';
import { sequenceSchema, type SequenceItem } from './social-sequences';

export async function sequenceScope(sb: SupabaseClient, userId: string) {
  const { assertUserModule } = await import('./business-modules.server');
  await assertUserModule(sb, userId, 'social');
  const { resolveCallerScope } = await import('./account-scope.server');
  const scope = await resolveCallerScope(sb, userId);
  if (!scope.partnerId) throw new Error('No business is linked to your account.');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  return { db: supabaseAdmin as SupabaseClient, partnerId: scope.partnerId };
}

async function checkSequencePages(db: SupabaseClient, partnerId: string, ids: string[]) {
  const r = await db.from('social_channels').select('id,platform,status,publish_mode,target_ref').eq('partner_id', partnerId).in('id', ids);
  if (r.error || r.data?.length !== new Set(ids).size) throw new Error('Select only pages belonging to your business.');
  if (r.data.some(c => !['facebook','instagram'].includes(c.platform) || c.publish_mode !== 'engine' || c.status !== 'connected' || !c.target_ref))
    throw new Error('Sequences currently support connected Facebook and Instagram pages with direct publishing.');
}

export async function saveSequence(sb: SupabaseClient, userId: string, input: z.infer<typeof sequenceSchema>) {
  const data = sequenceSchema.parse(input);
  const { db, partnerId } = await sequenceScope(sb, userId);
  await checkSequencePages(db, partnerId, data.channel_ids);
  const prefix = `/api/public/store-image/${userId}/`;
  if (data.items.some(i => !i.media_url.startsWith(prefix) || i.media_url.includes('..') || /%2f|%2e/i.test(i.media_url))) throw new Error('Use media uploaded from your own account.');
  const dates = data.items.map(i => new Date(i.planned_at).getTime());
  if ((dates[0] ?? 0) <= Date.now() || dates.some((d,i) => i > 0 && d <= (dates[i-1] ?? 0))) throw new Error('Choose a future start time and keep posting dates in order.');
  const r = await db.rpc('save_social_sequence', { _partner: partnerId, _user: userId, _name: data.name, _channels: [...new Set(data.channel_ids)], _items: data.items });
  if (r.error || !r.data) throw new Error('Could not save the sequence.');
  return { id: r.data as string };
}

export async function postNextSequence(sb: SupabaseClient, userId: string, id: string) {
  const { db, partnerId } = await sequenceScope(sb, userId);
  const s = await db.from('social_sequences').select('channel_ids,created_by').eq('partner_id', partnerId).eq('id', id).single();
  if (s.error || !s.data) throw new Error('Sequence not found.');
  await checkSequencePages(db, partnerId, s.data.channel_ids);
  const claim = await db.rpc('claim_social_sequence_item', { _sequence: id, _partner: partnerId });
  if (claim.error) throw new Error('Could not start the next post.');
  const item = (claim.data as SequenceItem[] | null)?.[0];
  if (!item) throw new Error('This sequence is paused, complete or awaiting review of the previous post.');
  let charged = false;
  let dispatchStarted = false;
  try {
    const { publicMediaUrl } = await import('./media-origin');
    const url = publicMediaUrl(item.media_url, process.env['PUBLIC_APP_URL']);
    const row = await db.from('content_items').insert({ partner_id: partnerId, title: item.caption.slice(0,80), body: item.caption, channel: 'facebook', format: 'own_upload', topic: 'Media sequence', brief: '', status: 'review', automation_status: 'done', approved_at: new Date().toISOString(), spec: { own_upload: '1', ...(item.media_kind === 'image' ? { image_url: url } : { video_url: url }) } }).select('id').single();
    if (row.error || !row.data) throw new Error('Could not prepare this post.');
    const tracked = await db.from('social_sequence_items').update({ content_id: row.data.id }).eq('id', item.id);
    if (tracked.error) throw new Error('Could not track this post.');
    const { chargeCredits, refundCredits } = await import('./credits.server');
    const creditError = await chargeCredits(partnerId, 'post', item.id);
    if (creditError) throw new Error(creditError);
    charged = true;
    const { dispatchPost } = await import('./marketing-dispatch.server');
    dispatchStarted = true;
    const result = await dispatchPost({ partnerId, contentId: row.data.id, ownerId: s.data.created_by, media: item.media_kind, channelIds: s.data.channel_ids, requireOwnCredentials: true });
    if (!result.sent) { await refundCredits(partnerId, 'post', item.id); charged = false; }
    const complete = result.sent === s.data.channel_ids.length && result.results.every(r => r.ok);
    const error = complete ? null : result.error ?? 'Some pages did not accept the post. Check publishing history before continuing.';
    const saved = await db.from('social_sequence_items').update({ status: complete ? 'published' : 'needs_review', result, error }).eq('id', item.id);
    if (saved.error) throw new Error('The publishing result could not be saved. Check your pages before continuing.');
    return { ok: complete, error, sent: result.sent };
  } catch (e) {
    if (charged && !dispatchStarted) { const { refundCredits } = await import('./credits.server'); await refundCredits(partnerId, 'post', item.id); }
    const message = e instanceof Error ? e.message : 'Could not post the next item.';
    // An interrupted external call may have succeeded: never retry it automatically.
    await db.from('social_sequence_items').update({ status: 'needs_review', error: message }).eq('id', item.id);
    throw new Error(message);
  }
}
