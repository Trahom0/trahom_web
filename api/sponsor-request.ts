// A sponsorship request from the /sponsor page (step 2: name and WhatsApp number for a chosen child).
//
// What happens to a request:
// 1. Trahom Core receives it, with the campaign (utm_source, utm_campaign) that brought the visitor, when
//    TRAHOM_CORE_REQUESTS_URL is set (signed like /api/orphan-status, see api/_lib/measure.ts).
// 2. The team also receives it by email (RESEND_TO_EMAIL), so no request is lost if Core is unreachable.
// 3. If the visitor accepted advertising measurement: Meta receives a Lead (with the same event id as the
//    browser pixel, and the phone number hashed), and the campaign ids are kept for this orphan's code so the
//    completed sponsorship can be reported later (see /api/orphan-status).
//
// Request body (JSON): { code, name, phone, country?, consent: true, language, event_id, measurement: boolean,
//   utm_source?, utm_campaign?, utm_medium?, gclid?, fbp?, fbc?, ga_client_id?, page_url, elapsed_ms }
// Answer: 200 { ok: true, ref } | 400 { error } | 403 | 429 | 502
import { randomBytes } from 'crypto';
import {
  clientIp,
  isFromOurSite,
  isOurUrl,
  normalizePhone,
  postToCore,
  saveAttribution,
  sendMetaEvents,
  sha256,
  userAgent
} from './_lib/measure.js';
import { metaEventHandler } from './_lib/meta-event.js';

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL;
const RESEND_TO_EMAIL = process.env.RESEND_TO_EMAIL;
const CORE_URL = process.env.TRAHOM_CORE_REQUESTS_URL ?? '';

// A person needs a few seconds to fill the form; bots submit instantly.
const MIN_FILL_TIME_MS = 2500;
const RATE_LIMIT = 5;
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

// Short reference the team and the sponsor can quote, e.g. TR-7K3M9Q.
const newReference = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return `TR-${Array.from(randomBytes(6), (byte) => alphabet[byte % alphabet.length]).join('')}`;
};

const emailTeam = async (request: Record<string, string>) => {
  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL || !RESEND_TO_EMAIL) {
    return false;
  }
  const rows = Object.entries(request)
    .filter(([, value]) => value)
    .map(([key, value]) => `<tr><td style="padding:4px 12px 4px 0;color:#555">${escapeHtml(key)}</td><td>${escapeHtml(value)}</td></tr>`)
    .join('');
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL,
        to: RESEND_TO_EMAIL.split(',').map((address) => address.trim()),
        subject: `Sponsorship request ${request.ref} — orphan ${request.orphan_code}`,
        html: `<p>New sponsorship request from trahom.org/sponsor</p><table>${rows}</table>`
      }),
      signal: AbortSignal.timeout(8_000)
    });
    return response.ok;
  } catch (error) {
    console.error('Sponsorship request email failed', error);
    return false;
  }
};

export default async function handler(req: any, res: any) {
  // /api/meta-event is rewritten here (vercel.json), to stay within the plan's 12 server functions.
  if (req.query?.a === 'event') {
    await metaEventHandler(req, res);
    return;
  }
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
  if (isRateLimited(clientIp(req) || 'unknown')) {
    res.status(429).json({ error: 'too-many-requests' });
    return;
  }

  let body: any = req.body;
  if (typeof body === 'string') {
    try {
      body = body.length > 6_000 ? null : JSON.parse(body);
    } catch {
      body = null;
    }
  }
  const code = text(body?.code, 40);
  const name = text(body?.name, 100);
  const phoneRaw = text(body?.phone, 40);
  const phone = normalizePhone(phoneRaw);
  const country = text(body?.country, 60);
  const language = ['EN', 'AR', 'TR'].includes(body?.language) ? body.language : 'EN';
  const eventId = text(body?.event_id, 80);
  const pageUrl = text(body?.page_url, 500);
  const elapsed = Number(body?.elapsed_ms);

  if (!code || !/^[\w-]+$/.test(code) || name.length < 2 || phone.length < 8 || phone.length > 15 || body?.consent !== true) {
    res.status(400).json({ error: 'invalid-fields' });
    return;
  }
  if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_TIME_MS) {
    res.status(400).json({ error: 'too-fast' });
    return;
  }

  const ref = newReference();
  const submittedAt = new Date().toISOString();
  const campaign = {
    utm_source: text(body?.utm_source, 120),
    utm_campaign: text(body?.utm_campaign, 120),
    utm_medium: text(body?.utm_medium, 120),
    gclid: text(body?.gclid, 300)
  };

  const forCore = {
    ref,
    source: 'website',
    orphan_code: code,
    name,
    phone: `+${phone}`,
    country,
    language,
    ...campaign,
    submitted_at: submittedAt
  };
  const [coreOk, emailOk] = await Promise.all([
    CORE_URL ? postToCore(CORE_URL, forCore) : Promise.resolve(false),
    emailTeam({ ...forCore, page: isOurUrl(pageUrl) ? pageUrl : '' })
  ]);
  if (!coreOk && !emailOk) {
    res.status(502).json({ error: 'not-delivered' });
    return;
  }

  // Advertising measurement, only with the visitor's consent.
  if (body?.measurement === true) {
    const phHash = sha256(phone);
    const fbp = text(body?.fbp, 200);
    const fbc = text(body?.fbc, 400);
    await Promise.all([
      /^[\w-]{8,80}$/.test(eventId)
        ? sendMetaEvents([
            {
              event_name: 'Lead',
              event_id: eventId,
              event_source_url: isOurUrl(pageUrl) ? pageUrl : undefined,
              user_data: {
                client_ip_address: clientIp(req),
                client_user_agent: userAgent(req),
                fbp,
                fbc,
                ph: [phHash],
                country: /^[a-z]{2}$/i.test(country) ? [sha256(country.toLowerCase())] : []
              },
              custom_data: { content_name: 'sponsor_form', content_category: 'orphan_sponsorship' }
            }
          ])
        : Promise.resolve(false),
      saveAttribution(code, {
        ref,
        at: submittedAt,
        language,
        ...campaign,
        fbp,
        fbc,
        ga_client_id: text(body?.ga_client_id, 60),
        ph_hash: phHash,
        page_url: isOurUrl(pageUrl) ? pageUrl : ''
      })
    ]);
  }

  res.status(200).json({ ok: true, ref });
}
