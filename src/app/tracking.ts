// Measurement.
//
// Google Analytics (already on every page, see index.html) receives the actions that matter for the
// Google Ads (Ad Grants) campaigns: a sponsorship request for an orphan, a WhatsApp chat, a contact message,
// a sign-up and a completed donation. No names, emails or phone numbers are ever sent, only the orphan's
// public code, the page and the amount.
//
// Advertising measurement (Meta Pixel), loaded only after the visitor agrees in the consent banner.
//
// - Nothing is sent to Meta before consent, and nothing at all if the visitor declines.
// - Automatic data collection is switched off (no "automatic advanced matching"), so text typed into the
//   donation or contact forms is never read by the pixel. Only page views and completed donations
//   (amount and currency, no personal details) are reported.

export const META_PIXEL_ID = '1607316087532710';
// Google Ads conversion "Orphan sponsorship request" (Ad Grants account Trahom).
const GOOGLE_ADS_SPONSOR_CONVERSION = 'AW-18499696410/Fzd7CO6QmLAdEJruq_VE';

const CONSENT_KEY = 'trahom-consent';
const PENDING_DONATION_KEY = 'trahom-pending-donation';
export const CONSENT_EVENT = 'trahom:consent-changed';
export const OPEN_CONSENT_EVENT = 'trahom:open-consent';

export type Consent = 'accepted' | 'declined' | null;

// ---------------------------------------------------------------------------------------------------------
// Where the visitor came from (utm_source, utm_campaign, and the Google/Meta click ids). Saved on the first
// page of the visit and replaced only when the visitor arrives again through a new campaign link, so a
// sponsorship request sent several pages later still carries the campaign that brought the visitor.
const ATTRIBUTION_KEY = 'trahom-attribution';
const ATTRIBUTION_DAYS = 30;

export type Attribution = {
  utm_source?: string;
  utm_campaign?: string;
  utm_medium?: string;
  gclid?: string;
  fbclid?: string;
  fbclid_at?: number;
  landing?: string;
  at?: number;
};

const clean = (value: string | null, max = 120) => (value ?? '').trim().slice(0, max).replace(/[^\p{L}\p{N}._\-+ |:/]/gu, '');

export const captureAttribution = () => {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const fresh: Attribution = {};
    for (const key of ['utm_source', 'utm_campaign', 'utm_medium', 'gclid', 'fbclid'] as const) {
      const value = clean(params.get(key), key === 'gclid' || key === 'fbclid' ? 300 : 120);
      if (value) {
        fresh[key] = value;
      }
    }
    if (!Object.keys(fresh).length) {
      return;
    }
    if (fresh.fbclid) {
      fresh.fbclid_at = Date.now();
    }
    fresh.landing = window.location.pathname.slice(0, 200);
    fresh.at = Date.now();
    window.localStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(fresh));
  } catch {
    // Private mode: the campaign is simply not remembered.
  }
};

export const getAttribution = (): Attribution => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(ATTRIBUTION_KEY) ?? 'null') as Attribution | null;
    if (!saved || Date.now() - (saved.at ?? 0) > ATTRIBUTION_DAYS * 24 * 60 * 60 * 1000) {
      return {};
    }
    return saved;
  } catch {
    return {};
  }
};

const readCookie = (name: string) => {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
};

// A random id for this browser on our site, kept only after consent. Sent to Meta (hashed on our server,
// and by the pixel itself) as external_id, so the visitor's events match each other.
const VISITOR_ID_KEY = 'trahom-vid';
const visitorId = () => {
  try {
    let id = window.localStorage.getItem(VISITOR_ID_KEY) ?? '';
    if (!/^[\w-]{8,80}$/.test(id)) {
      id = newEventId();
      window.localStorage.setItem(VISITOR_ID_KEY, id);
    }
    return id;
  } catch {
    return '';
  }
};

// Meta's browser id (_fbp) and click id (_fbc), sent with server events so Meta can match them to the ad.
export const metaBrowserIds = () => {
  const attribution = getAttribution();
  const fbc = readCookie('_fbc') || (attribution.fbclid ? `fb.1.${attribution.fbclid_at ?? Date.now()}.${attribution.fbclid}` : '');
  return { fbp: readCookie('_fbp'), fbc, external_id: getConsent() === 'accepted' ? visitorId() : '' };
};

// Google Analytics' visitor id (from the _ga cookie), so a sponsorship completed later can be credited
// to the same visit and imported into Google Ads.
export const gaClientId = () => {
  const value = readCookie('_ga');
  const parts = value.split('.');
  return parts.length >= 4 ? `${parts[2]}.${parts[3]}` : '';
};

export const newEventId = () => {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
};


type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown; callMethod?: (...args: unknown[]) => void };

export const getConsent = (): Consent => {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === 'accepted' || value === 'declined' ? value : null;
  } catch {
    return null;
  }
};

export const setConsent = (value: 'accepted' | 'declined') => {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Private mode: the choice lasts for this visit only.
  }
  // Google's advertising storage follows the same choice (see the Consent Mode defaults in index.html).
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  const state = value === 'accepted' ? 'granted' : 'denied';
  w.gtag?.('consent', 'update', { ad_storage: state, ad_user_data: state, ad_personalization: state });
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
};

let pixelLoaded = false;

// The standard Meta Pixel loader, run only after consent.
const loadMetaPixel = () => {
  if (pixelLoaded || typeof window === 'undefined') {
    return;
  }
  pixelLoaded = true;
  const w = window as unknown as { fbq?: Fbq; _fbq?: Fbq };
  if (!w.fbq) {
    const fbq: Fbq = function (...args: unknown[]) {
      if (fbq.callMethod) {
        fbq.callMethod(...args);
      } else {
        fbq.queue?.push(args);
      }
    } as Fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    w.fbq = fbq;
    w._fbq = w._fbq ?? fbq;
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
  }
  w.fbq?.('set', 'autoConfig', false, META_PIXEL_ID);
  const externalId = visitorId();
  w.fbq?.('init', META_PIXEL_ID, externalId ? { external_id: externalId } : {});
};

const gaEvent = (name: string, params: Record<string, string | number>) => {
  if (typeof window === 'undefined') {
    return;
  }
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag === 'function') {
    w.gtag('event', name, params);
  }
};

// A key page was opened (the app page or the sponsorship page): one event per visit to that page, for Google Ads goals.
export const trackKeyPageView = (page: 'app' | 'sponsor', language: string) => {
  gaEvent(page === 'app' ? 'app_page_view' : 'sponsor_page_view', { language });
};

// The sponsorship request window opened for a chosen child: the start of a sponsorship.
export const trackBeginSponsorship = (orphanCode: string, language: string) => {
  gaEvent('begin_sponsorship', { orphan_code: orphanCode, language });
  metaEvent('InitiateCheckout', { content_name: 'sponsor_form', content_category: 'orphan_sponsorship' });
};

// "Request documents" on an orphan's card: the main result of the orphan sponsorship campaigns.
export const trackSponsorRequest = (orphanCode: string, language: string) => {
  gaEvent('sponsor_request', { orphan_code: orphanCode, language, method: 'whatsapp' });
  gaEvent('sponsorship_request', { orphan_code: orphanCode, language, method: 'whatsapp' });
  gaEvent('conversion', { send_to: GOOGLE_ADS_SPONSOR_CONVERSION });
  metaEvent('Lead', { content_name: 'whatsapp_documents', content_category: 'orphan_sponsorship' });
};

export const trackWhatsAppClick = (page: string, orphanCode = '') => {
  gaEvent('whatsapp_click', orphanCode ? { page_key: page, orphan_code: orphanCode } : { page_key: page });
  metaEvent('Contact', { content_name: 'whatsapp', content_category: page });
};

// A tap on a "get the app" link. placement says where on the site it was (hero banner or app section).
export const trackAppDownload = (store: 'google-play' | 'app-store', placement: string, language: string) => {
  gaEvent('app_download_click', { store, platform: store === 'app-store' ? 'ios' : 'android', placement, language });
  metaEvent('AppDownloadClick', { content_name: store, content_category: placement }, newEventId(), true);
};

export const trackContactSent = (language: string) => {
  gaEvent('generate_lead', { form: 'contact', language });
};

export const trackSignUp = (topic: string, language: string) => {
  gaEvent('sign_up', { method: topic, language });
};

const fbq = (...args: unknown[]) => {
  const w = window as unknown as { fbq?: Fbq };
  w.fbq?.(...args);
};

// Sends one event to Meta twice with the same event id: from the browser (pixel) and from our server
// (Conversions API, /api/meta-event), so events blocked in the browser still arrive and Meta counts each
// once. Only after consent, like the pixel itself.
const metaEvent = (name: string, params: Record<string, string | number> = {}, eventId = newEventId(), custom = false) => {
  if (typeof window === 'undefined' || getConsent() !== 'accepted') {
    return;
  }
  loadMetaPixel();
  fbq(custom ? 'trackCustom' : 'track', name, params, { eventID: eventId });
  try {
    const body = JSON.stringify({ event_name: name, event_id: eventId, url: window.location.href, ...metaBrowserIds(), params });
    void fetch('/api/meta-event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => undefined);
  } catch {
    // Measurement must never break the page.
  }
};

// The sponsorship landing page was opened.
export const trackSponsorPageView = (language: string) => {
  gaEvent('view_item_list', { item_list_name: 'sponsor_page', language });
  metaEvent('ViewContent', { content_name: 'sponsor_page', content_category: 'orphan_sponsorship' });
};

// The sponsorship request form was sent. The server reports the same Lead to Meta with this event id
// (and the hashed phone number for matching), so only the browser half is sent from here.
export const trackSponsorFormSent = (orphanCode: string, language: string, eventId: string) => {
  gaEvent('sponsor_request', { orphan_code: orphanCode, language, method: 'form' });
  gaEvent('sponsorship_request', { orphan_code: orphanCode, language, method: 'form' });
  gaEvent('generate_lead', { form: 'sponsor', language });
  gaEvent('conversion', { send_to: GOOGLE_ADS_SPONSOR_CONVERSION });
  if (getConsent() === 'accepted') {
    loadMetaPixel();
    fbq('track', 'Lead', { content_name: 'sponsor_form', content_category: 'orphan_sponsorship' }, { eventID: eventId });
  }
};

// Called on first load and on every page change inside the site.
export const trackPageView = () => {
  if (typeof window === 'undefined' || getConsent() !== 'accepted') {
    return;
  }
  metaEvent('PageView');
};

// The visitor pressed "proceed to payment".
export const trackCheckoutStarted = (amount: number) => {
  if (typeof window === 'undefined' || getConsent() !== 'accepted') {
    return;
  }
  loadMetaPixel();
  fbq('track', 'InitiateCheckout', { value: amount, currency: 'USD', content_category: 'donation' });
};

// Measurement details sent with a new donation, so that our server can report the paid donation to Meta
// (Conversions API, from the Stripe webhook) with the same event id as the browser's Donate. Empty without consent.
export const donationMeasurement = () => {
  if (typeof window === 'undefined' || getConsent() !== 'accepted') {
    return null;
  }
  return { event_id: newEventId(), ...metaBrowserIds() };
};

// Remember the donation just before going to Stripe, so it can be reported once the visitor comes back paid.
export const rememberPendingDonation = (amount: number, frequency: string, eventId = '') => {
  try {
    window.sessionStorage.setItem(PENDING_DONATION_KEY, JSON.stringify({ amount, frequency, eventId, at: Date.now() }));
  } catch {
    // Not critical.
  }
};

export const reportCompletedDonation = () => {
  let pending: { amount?: number; frequency?: string; eventId?: string; at?: number } | null = null;
  try {
    pending = JSON.parse(window.sessionStorage.getItem(PENDING_DONATION_KEY) ?? 'null');
    window.sessionStorage.removeItem(PENDING_DONATION_KEY);
  } catch {
    pending = null;
  }
  // Only a donation started in this tab within the last 2 hours is reported, and only once.
  if (!pending || typeof pending.amount !== 'number' || Date.now() - (pending.at ?? 0) > 2 * 60 * 60 * 1000) {
    return;
  }
  gaEvent('donation_completed', { value: pending.amount, currency: 'USD', frequency: pending.frequency === 'monthly' ? 'monthly' : 'one-time' });
  if (getConsent() !== 'accepted') {
    return;
  }
  loadMetaPixel();
  fbq(
    'track',
    'Donate',
    { value: pending.amount, currency: 'USD', content_category: pending.frequency === 'monthly' ? 'monthly' : 'one-time' },
    pending.eventId ? { eventID: pending.eventId } : undefined
  );
};
