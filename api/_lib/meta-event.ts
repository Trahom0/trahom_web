// Server half of the Meta events sent by the site (Conversions API). Served at /api/meta-event, which
// vercel.json rewrites to /api/sponsor-request?a=event (the Hobby plan allows 12 server functions). The browser sends the same event to
// the pixel with the same event id, so Meta keeps one of the two. Called only after the visitor accepted
// advertising measurement (see src/app/tracking.ts).
//
// Accepted events: PageView, ViewContent, Lead, Contact (WhatsApp), InitiateCheckout (sponsorship window), AppDownloadClick.
// Donate is never accepted from a browser: it is sent by /api/stripe-webhook once Stripe confirms the payment.
// CompleteRegistration is never accepted from a browser: it is
// sent by /api/orphan-status when Trahom Core records the sponsorship.
import { clientIp, isFromOurSite, isOurUrl, sendMetaEvents, userAgent } from './measure.js';

const ALLOWED_EVENTS = new Set(['PageView', 'ViewContent', 'Lead', 'Contact', 'InitiateCheckout', 'AppDownloadClick']);
const ALLOWED_PARAMS = new Set(['content_name', 'content_category']);

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export async function metaEventHandler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'method-not-allowed' });
    return;
  }
  if (!isFromOurSite(req)) {
    res.status(403).json({ error: 'forbidden' });
    return;
  }
  let body: any = req.body;
  if (typeof body === 'string') {
    try {
      body = body.length > 4_000 ? null : JSON.parse(body);
    } catch {
      body = null;
    }
  }
  const eventName = text(body?.event_name, 40);
  const eventId = text(body?.event_id, 80);
  const url = text(body?.url, 500);
  if (!ALLOWED_EVENTS.has(eventName) || !/^[\w-]{8,80}$/.test(eventId) || !isOurUrl(url)) {
    res.status(400).json({ error: 'invalid-event' });
    return;
  }
  const params: Record<string, string> = {};
  if (body?.params && typeof body.params === 'object') {
    for (const [key, value] of Object.entries(body.params)) {
      if (ALLOWED_PARAMS.has(key)) {
        params[key] = text(value, 80);
      }
    }
  }
  const accepted = await sendMetaEvents([
    {
      event_name: eventName,
      event_id: eventId,
      event_source_url: url,
      user_data: {
        client_ip_address: clientIp(req),
        client_user_agent: userAgent(req),
        fbp: text(body?.fbp, 200),
        fbc: text(body?.fbc, 400)
      },
      custom_data: params
    }
  ]);
  res.status(accepted ? 200 : 202).json({ ok: accepted });
}
