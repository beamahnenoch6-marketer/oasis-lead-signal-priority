import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/public/tiktok/return')({
  server: { handlers: { GET: ({ request }) => {
    const url = new URL(request.url);
    const success = url.searchParams.get('success') === 'true';
    const code = url.searchParams.get('code');
    const connectorId = url.searchParams.get('connector_id');
    const offline = url.searchParams.get('offline_access_allowed') !== 'false';
    const payload = JSON.stringify({ type: 'knl-tiktok-complete', connectorId, success: success && connectorId === 'tiktok' && Boolean(code) && offline, code: success && offline ? code : null, error: offline ? 'TikTok consent did not complete.' : 'TikTok offline access must be enabled.' }).replace(/</g, '\\u003c');
    return new Response(`<!doctype html><html><head><meta charset="utf-8"><title>TikTok connection · KnL Mall</title></head><body><p>Finishing TikTok connection…</p><script>const result=${payload};if(window.opener){window.opener.postMessage(result,window.location.origin);window.close();}else{document.querySelector('p').textContent='Return to KnL Mall and connect TikTok again.';}</script></body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
  } } },
});