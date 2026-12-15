// A donor's request for a specific record of their donation, sent from the thank-you card on /donate.
//
// 1. The Stripe checkout session is checked: it must be paid, and less than 30 days old.
// 2. The request is kept on the donation itself in Stripe, as metadata on the payment (one-time) or on the
//    subscription (monthly), so it stays with the donation and the team can see it in Stripe too:
//      doc_request_options, doc_request_dedication, doc_request_comment, doc_request_whatsapp,
//      doc_request_email, doc_request_lang, doc_request_at, doc_request_status (new → in_progress → done)
// 3. The team receives it by email (RESEND_TO_EMAIL), and follows it in the admin panel (طلبات التوثيق).
//
// Body (JSON): { session_id, options: ('photo'|'video'|'dedication'|'report')[], dedication?, comment?,
//   whatsapp?, consent: true, language }
// Answer: 200 { ok: true } | 400 { error } | 403 | 404 (not a paid donation) | 429 | 503
import { clientIp, isFromOurSite } from './_lib/measure.js';

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL;
const RESEND_TO_EMAIL = process.env.RESEND_TO_EMAIL;

const OPTIONS = new Set(['photo', 'video', 'dedication', 'report']);
const OPTION_NAMES: Record<string, string> = {
  photo: 'Photo / صورة',
  video: 'Short video / فيديو قصير',
  dedication: 'Name or dedication / اسم أو إهداء',
  report: 'Delivery message / رسالة وصول'
};
const MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
const RATE_LIMIT = 6;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const recent = new Map<string, number[]>();

const isRateLimited = (ip: string) => {
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((time) => now - time < RATE_WINDOW_MS);
  times.push(now);
  recent.set(ip, times);
  if (recent.size > 5000) {
    recent.clear();
  }
  return times.length > RATE_LIMIT;
};

const text = (value: unknown, max: number) =>
  typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] as string);

const stripe = async (path: string, form?: URLSearchParams) => {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: form ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
      ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {})
    },
    body: form,
    signal: AbortSignal.timeout(8_000)
  });
  return { ok: response.ok, status: response.status, data: await response.json().catch(() => ({})) };
};

export default async function handler(req: any, res: any) {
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
  if (!STRIPE_SECRET_KEY) {
    res.status(503).json({ error: 'not-configured' });
    return;
  }
  if (isRateLimited(clientIp(req) || 'unknown')) {
    res.status(429).json({ error: 'too-many-requests' });
    return;
  }

  let body: any = req.body;
  if (typeof body === 'string') {
    try {
      body = body.length > 5_000 ? null : JSON.parse(body);
    } catch {
      body = null;
    }
  }
  const sessionId = text(body?.session_id, 200);
  const options = Array.isArray(body?.options) ? [...new Set(body.options.filter((item: unknown) => typeof item === 'string' && OPTIONS.has(item)))] as string[] : [];
  const dedication = options.includes('dedication') ? text(body?.dedication, 60) : '';
  const comment = text(body?.comment, 400);
  const whatsappRaw = text(body?.whatsapp, 30);
  const whatsappDigits = whatsappRaw.replace(/[^\d]/g, '').replace(/^00/, '');
  const language = ['EN', 'AR', 'TR'].includes(body?.language) ? body.language : 'EN';

  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId) || body?.consent !== true) {
    res.status(400).json({ error: 'invalid-fields' });
    return;
  }
  if ((!options.length && !comment) || (options.includes('dedication') && !dedication)) {
    res.status(400).json({ error: 'empty-request' });
    return;
  }
  if (whatsappRaw && (whatsappDigits.length < 8 || whatsappDigits.length > 15)) {
    res.status(400).json({ error: 'invalid-phone' });
    return;
  }

  // Only a real, paid donation from the last 30 days can carry a request.
  const session = await stripe(`checkout/sessions/${encodeURIComponent(sessionId)}`);
  const s = session.data;
  const paid = s?.status === 'complete' && (s?.payment_status === 'paid' || s?.payment_status === 'no_payment_required');
  if (!session.ok || !paid || Date.now() / 1000 - Number(s?.created ?? 0) > MAX_AGE_SECONDS) {
    res.status(404).json({ error: 'donation-not-found' });
    return;
  }
  const target = s.subscription
    ? { kind: 'subscriptions', id: String(s.subscription) }
    : s.payment_intent
      ? { kind: 'payment_intents', id: String(s.payment_intent) }
      : null;
  if (!target) {
    res.status(404).json({ error: 'donation-not-found' });
    return;
  }

  const email = text(s?.customer_details?.email ?? s?.customer_email, 200);
  const at = new Date().toISOString();
  const metadata: Record<string, string> = {
    doc_request_options: options.join(','),
    doc_request_dedication: dedication,
    doc_request_comment: comment,
    doc_request_whatsapp: whatsappDigits ? `+${whatsappDigits}` : '',
    doc_request_email: email,
    doc_request_lang: language,
    doc_request_at: at,
    doc_request_status: 'new'
  };
  const form = new URLSearchParams();
  for (const [key, value] of Object.entries(metadata)) {
    form.append(`metadata[${key}]`, value);
  }
  const saved = await stripe(`${target.kind}/${target.id}`, form);
  if (!saved.ok) {
    console.error('Saving the documentation request on Stripe failed', saved.status);
    res.status(503).json({ error: 'not-saved' });
    return;
  }

  // Tell the team (the request is already safe on Stripe, so an email failure does not fail the request).
  if (RESEND_API_KEY && RESEND_FROM_EMAIL && RESEND_TO_EMAIL) {
    const live = sessionId.startsWith('cs_live_');
    const dashboard = `https://dashboard.stripe.com/${live ? '' : 'test/'}${target.kind === 'subscriptions' ? 'subscriptions' : 'payments'}/${target.id}`;
    const amount = `${(Number(s.amount_total ?? 0) / 100).toFixed(2)} ${String(s.currency ?? '').toUpperCase()}`;
    const rows: [string, string][] = [
      ['Amount', amount],
      ['Type', target.kind === 'subscriptions' ? 'Monthly' : 'One-time'],
      ['Cause', text(s?.metadata?.cause, 60)],
      ['Donor', text(s?.metadata?.donor_name ?? s?.customer_details?.name, 100)],
      ['Email', email],
      ['WhatsApp', metadata.doc_request_whatsapp],
      ['Record requested', options.map((option) => OPTION_NAMES[option]).join(' · ')],
      ['Name / dedication', dedication],
      ['Comment', comment],
      ['Language', language]
    ];
    const html = `<p>A donor asked for a specific record of their donation. Follow it in the admin panel (طلبات التوثيق).</p><table>${rows
      .filter(([, value]) => value)
      .map(([key, value]) => `<tr><td style="padding:4px 12px 4px 0;color:#555">${escapeHtml(key)}</td><td>${escapeHtml(value)}</td></tr>`)
      .join('')}</table><p><a href="${dashboard}">Open the donation in Stripe</a></p>`;
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: RESEND_FROM_EMAIL,
          to: RESEND_TO_EMAIL.split(',').map((address) => address.trim()),
          subject: `Documentation request — ${amount}${dedication ? ` — ${dedication}` : ''}`,
          html
        }),
        signal: AbortSignal.timeout(8_000)
      });
    } catch (error) {
      console.error('Documentation request email failed', error);
    }
  }

  res.status(200).json({ ok: true });
}
