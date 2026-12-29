// Shared server helpers for measuring sponsorship requests (files under api/_lib are not public endpoints).
//
// - Meta Conversions API: the server half of each Meta event (the browser half is the pixel).
// - Google Analytics Measurement Protocol: reports a sponsorship completed later in Trahom Core to the
//   visit that sent the request, so it can be imported into Google Ads as a conversion.
// - Trahom Core: signed server-to-server calls, same scheme as /api/orphan-status.
// - Attribution store: for each orphan code that received a request through the site, the campaign and
//   advertising ids needed to report the completed sponsorship later. No name and no readable phone number
//   is stored: only a SHA-256 hash of the phone number, which is the format Meta requires for matching.
//
// Environment variables (Vercel → Settings → Environment Variables):
//   META_CAPI_TOKEN              Conversions API access token (Events Manager → Settings → Generate access token)
//   META_TEST_EVENT_CODE         optional, Preview only: shows the events in Events Manager → Test events
//   GA4_API_SECRET               Measurement Protocol secret (GA4 → Admin → Data streams → Web → Measurement Protocol API secrets)
//   TRAHOM_CORE_REQUESTS_URL     optional: Trahom Core endpoint that receives sponsorship requests
//   TRAHOM_WEBSITE_API_SECRET    shared secret already used by /api/orphan-status (signs the calls to Core)
import { createHash, createHmac } from 'crypto';
import { list, put } from '@vercel/blob';

export const META_PIXEL_ID = '1607316087532710';
const GA4_MEASUREMENT_ID = 'G-KLGCRCDD9P';
const GRAPH_VERSION = 'v21.0';

export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

// E.164 digits only (Meta wants the country code, no "+", no spaces).
export const normalizePhone = (value: string) => value.replace(/[^\d]/g, '').replace(/^00/, '');

export const clientIp = (req: any) => String(req.headers?.['x-forwarded-for'] ?? '').split(',')[0].trim();
export const userAgent = (req: any) => String(req.headers?.['user-agent'] ?? '').slice(0, 400);

const ALLOWED_HOSTS = ['trahom.org', 'www.trahom.org'];

// Only accept calls sent from our own site (or, outside production, its Vercel previews and local tests).
export const isFromOurSite = (req: any) => {
  const source = String(req.headers?.origin ?? req.headers?.referer ?? '');
  try {
    const host = new URL(source).hostname.toLowerCase();
    if (ALLOWED_HOSTS.includes(host)) {
      return true;
    }
    if (process.env.VERCEL_ENV === 'production') {
      return false;
    }
    return /^trahom-web(-[a-z0-9-]+)?\.vercel\.app$/.test(host) || host === 'localhost';
  } catch {
    return false;
  }
};

export const isOurUrl = (url: string) => {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return ALLOWED_HOSTS.includes(host) || /^trahom-web(-[a-z0-9-]+)?\.vercel\.app$/.test(host) || host === 'localhost';
  } catch {
    return false;
  }
};

export type MetaUserData = {
  client_ip_address?: string;
  client_user_agent?: string;
  fbp?: string;
  fbc?: string;
  ph?: string[];
  em?: string[];
  fn?: string[];
  ln?: string[];
  ct?: string[];
  st?: string[];
  zp?: string[];
  country?: string[];
  external_id?: string[];
};

const cookieValue = (req: any, name: string) => {
  const match = String(req?.headers?.cookie ?? '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  if (!match) return '';
  try {
    return decodeURIComponent(match[1]).slice(0, 400);
  } catch {
    return '';
  }
};

const headerText = (req: any, name: string) => {
  const raw = String(req?.headers?.[name] ?? '');
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};

// Hashes one value the way Meta asks (lower case, no spaces), or nothing when empty.
const hashed = (value: string) => {
  const clean = value.toLowerCase().replace(/[\s.,'-]/g, '');
  return clean ? [sha256(clean)] : [];
};

// What a server event can tell Meta about the visitor who made the request, for matching: IP address, browser,
// Meta's browser and click ids (from the request's cookies when the page did not send them), the visitor's
// own random id on this site, and the city, region, postcode and country that Vercel derives from the IP
// address. Everything personal is hashed (SHA-256) except IP, browser and Meta's ids, as Meta requires.
export const requestUserData = (req: any, extra: { fbp?: string; fbc?: string; externalId?: string } = {}): MetaUserData => ({
  client_ip_address: clientIp(req),
  client_user_agent: userAgent(req),
  fbp: extra.fbp || cookieValue(req, '_fbp'),
  fbc: extra.fbc || cookieValue(req, '_fbc'),
  external_id: extra.externalId && /^[\w-]{8,80}$/.test(extra.externalId) ? [sha256(extra.externalId)] : [],
  country: hashed(headerText(req, 'x-vercel-ip-country')),
  st: hashed(headerText(req, 'x-vercel-ip-country-region')),
  ct: hashed(headerText(req, 'x-vercel-ip-city')),
  zp: hashed(headerText(req, 'x-vercel-ip-postal-code'))
});

// First and last name, hashed for Meta.
export const hashedName = (fullName: string) => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return { fn: hashed(parts[0] ?? ''), ln: parts.length > 1 ? hashed(parts[parts.length - 1]) : [] };
};

export type MetaServerEvent = {
  event_name: string;
  event_id: string;
  event_time?: number;
  event_source_url?: string;
  action_source?: 'website' | 'system_generated';
  user_data: MetaUserData;
  custom_data?: Record<string, string | number>;
};

// Returns true when Meta accepted the events. Never throws: measurement must not break a request.
export const sendMetaEvents = async (events: MetaServerEvent[]) => {
  const token = process.env.META_CAPI_TOKEN;
  if (!token || !events.length) {
    return false;
  }
  const data = events.map((event) => {
    const userData = Object.fromEntries(
      Object.entries(event.user_data).filter(([, value]) => (Array.isArray(value) ? value.length : Boolean(value)))
    );
    return {
      action_source: 'website',
      event_time: Math.floor(Date.now() / 1000),
      ...event,
      user_data: userData
    };
  });
  const body: Record<string, unknown> = { data };
  const testCode = process.env.META_TEST_EVENT_CODE;
  if (testCode && process.env.VERCEL_ENV !== 'production') {
    body.test_event_code = testCode;
  }
  try {
    const response = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5_000)
    });
    if (!response.ok) {
      console.error('Meta Conversions API refused the events', response.status, (await response.text()).slice(0, 300));
      return false;
    }
    return true;
  } catch (error) {
    console.error('Meta Conversions API failed', error);
    return false;
  }
};

// Google Analytics 4 event sent from the server for a visitor (client id from the _ga cookie).
export const sendGa4Event = async (clientId: string, name: string, params: Record<string, string | number>) => {
  const secret = process.env.GA4_API_SECRET;
  if (!secret || !clientId) {
    return false;
  }
  try {
    const response = await fetch(
      `https://www.google-analytics.com/mp/collect?measurement_id=${GA4_MEASUREMENT_ID}&api_secret=${encodeURIComponent(secret)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: clientId, events: [{ name, params }] }),
        signal: AbortSignal.timeout(5_000)
      }
    );
    return response.ok || response.status === 204;
  } catch (error) {
    console.error('GA4 Measurement Protocol failed', error);
    return false;
  }
};

// POST to Trahom Core, signed like /api/orphan-status:
//   X-Trahom-Timestamp: <unix seconds>
//   X-Trahom-Signature: sha256=<hex HMAC-SHA256 of `${timestamp}.${body}`>
export const postToCore = async (url: string, payload: unknown) => {
  const secret = process.env.TRAHOM_WEBSITE_API_SECRET ?? '';
  if (!url || secret.length < 32) {
    return false;
  }
  const body = JSON.stringify(payload);
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Trahom-Timestamp': timestamp, 'X-Trahom-Signature': `sha256=${signature}` },
      body,
      signal: AbortSignal.timeout(8_000)
    });
    if (!response.ok) {
      console.error('Trahom Core refused the sponsorship request', response.status);
    }
    return response.ok;
  } catch (error) {
    console.error('Trahom Core request failed', error);
    return false;
  }
};

// ---------------------------------------------------------------------------------------------------------
// Attribution store. The file name is a keyed hash of the orphan code, so the files cannot be listed or
// guessed from a code, even though the Blob store is public.
export type StoredAttribution = {
  ref: string;
  at: string;
  language: string;
  utm_source: string;
  utm_campaign: string;
  utm_medium: string;
  gclid: string;
  fbp: string;
  fbc: string;
  ga_client_id: string;
  ph_hash: string;
  page_url: string;
  completed_at?: string;
};

const attributionPath = (code: string) => {
  const key = process.env.TRAHOM_WEBSITE_API_SECRET || process.env.BLOB_READ_WRITE_TOKEN || '';
  return `sponsor-attribution/${createHmac('sha256', key).update(`attribution:${code}`).digest('hex').slice(0, 40)}.json`;
};

export const saveAttribution = async (code: string, data: StoredAttribution) => {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return false;
  }
  try {
    await put(attributionPath(code), JSON.stringify(data), {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
      cacheControlMaxAge: 60
    });
    return true;
  } catch (error) {
    console.error('Attribution save failed', error);
    return false;
  }
};

export const readAttribution = async (code: string): Promise<StoredAttribution | null> => {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return null;
  }
  try {
    const pathname = attributionPath(code);
    const page: any = await list({ prefix: pathname, limit: 1 });
    const file = page.blobs.find((item: { pathname: string }) => item.pathname === pathname);
    if (!file) {
      return null;
    }
    const response = await fetch(`${file.url}?v=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(5_000) });
    return response.ok ? ((await response.json()) as StoredAttribution) : null;
  } catch (error) {
    console.error('Attribution read failed', error);
    return null;
  }
};
