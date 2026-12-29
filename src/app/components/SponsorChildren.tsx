import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import orphanPlaceholderImage from '../../assets/homepage-card-orphan-campaign.jpg';
import { content } from '../../content';
import { formatTemplate } from '../../content/utils';
import { type LanguageCode, whatsappNumber } from '../routes';
import { gaClientId, getAttribution, getConsent, metaBrowserIds, newEventId, trackBeginSponsorship, trackSponsorFormSent, trackSponsorRequest } from '../tracking';
import { AppStoreLinks } from './AppStoreLinks';

// Shared by the sponsorship page (/sponsor) and the homepage strip: the children waiting for a sponsor
// (faces covered, initials only) and the two-step request (name and WhatsApp number, or WhatsApp directly).

export type OrphanProfile = {
  code: string;
  descriptionEn: string;
  descriptionAr: string;
  descriptionTr: string;
  image: string;
};

export type Child = { code: string; initials: string; age: string; line: string; image: string };

const GENERIC_SENTENCE = /بكفالتك|Your sponsorship|Sponsorluğunuz/i;

// The system's descriptions read "The child M.A., 9 years old. She lost her father. Your sponsorship…".
// The card shows the initials, the age and the middle sentence (the child's situation), when present.
export const toChild = (profile: OrphanProfile, language: LanguageCode, fallbackLine: string): Child => {
  const description = (language === 'AR' ? profile.descriptionAr || profile.descriptionEn : profile.descriptionEn || profile.descriptionAr) ?? '';
  const initials =
    /(?:الطفلة|الطفل)\s+([^\s،,]+)/.exec(description)?.[1] ?? /The child\s+([^,]+),/i.exec(description)?.[1] ?? '';
  const age = /(\d{1,2})/.exec(description)?.[1] ?? '';
  const sentences = description.split(/(?<=\.)\s+/).map((sentence) => sentence.trim()).filter(Boolean);
  const line = sentences.slice(1).filter((sentence) => !GENERIC_SENTENCE.test(sentence)).join(' ');
  const image = profile.image
    ? /^https:\/\/ik\.imagekit\.io\//.test(profile.image) && !profile.image.includes('?')
      ? `${profile.image}?tr=w-400,h-400,q-70`
      : profile.image
    : orphanPlaceholderImage;
  return { code: profile.code, initials: initials.replace(/[،,]$/, ''), age, line: line || fallbackLine, image };
};

export const whatsappLink = (message: string) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;


// Loads children waiting for a sponsor: `sample` picked at random, or one child by `code`.
export function useWaitingChildren(language: LanguageCode, options: { sample?: number; code?: string; skip?: boolean }) {
  const [children, setChildren] = useState<Child[] | null>(null);
  const [failed, setFailed] = useState(false);
  const fallbackLine = content.sponsorLanding.children.fallbackLine;
  const query = options.code ? `code=${encodeURIComponent(options.code)}` : `sample=${options.sample ?? 6}`;
  useEffect(() => {
    if (options.skip) {
      return undefined;
    }
    let active = true;
    fetch(`/api/orphans?${query}`)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: { profiles?: OrphanProfile[] }) => {
        if (active) {
          setChildren((data.profiles ?? []).slice(0, options.sample ?? 6).map((profile) => toChild(profile, language, fallbackLine)));
        }
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [language, query, options.skip]);
  return { children, failed };
}

// A grid of child cards (face covered, initials, age, situation, code) with a "Sponsor now" button each.
export function ChildCards({
  children,
  count,
  onSponsor,
  columns = 'grid-cols-2 lg:grid-cols-3'
}: {
  children: Child[] | null;
  count: number;
  onSponsor: (child: Child) => void;
  columns?: string;
}) {
  const labels = content.sponsorLanding.children;
  if (!children) {
    return (
      <ul className={`grid gap-4 ${columns}`} aria-label={labels.loading}>
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="rounded-2xl bg-white border border-black/5 overflow-hidden">
            <div className="aspect-square bg-[#efe7d6] animate-pulse" />
            <div className="p-4 space-y-2">
              <div className="h-4 w-2/3 bg-black/5 rounded" />
              <div className="h-3 w-full bg-black/5 rounded" />
            </div>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className={`grid gap-4 ${columns}`}>
      {children.map((child) => (
        <li key={child.code} className="rounded-2xl bg-white border border-black/5 shadow-sm overflow-hidden flex flex-col">
          <img
            src={child.image}
            alt=""
            width={400}
            height={400}
            loading="lazy"
            decoding="async"
            className="w-full aspect-square object-cover bg-[#efe7d6]"
          />
          <div className="p-3 sm:p-4 flex flex-col gap-2 flex-1 min-w-0">
            <p className="font-medium leading-snug">
              {child.initials}
              {child.age ? <span className="text-foreground/60 font-normal"> · {formatTemplate(labels.ageTemplate, { age: child.age })}</span> : null}
            </p>
            <p className="text-sm text-foreground/70 leading-relaxed flex-1">{child.line}</p>
            <p className="text-xs text-foreground/50">
              {labels.codeLabel}: <span dir="ltr" className="font-mono">{child.code}</span>
            </p>
            <button
              type="button"
              onClick={() => onSponsor(child)}
              className="mt-1 w-full rounded-full bg-[#e1a226] hover:bg-[#c78f1f] text-white py-2.5 text-sm font-medium transition-colors"
            >
              {labels.cta}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

// Step 2: name and WhatsApp number for the chosen child, or WhatsApp directly.
export function RequestSheet({ child, language, onClose }: { child: Child; language: LanguageCode; onClose: () => void }) {
  const labels = content.sponsorLanding.form;
  const openedAt = useRef(Date.now());
  const firstField = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [reference, setReference] = useState('');

  useEffect(() => {
    trackBeginSponsorship(child.code, language);
  }, [child.code]);

  useEffect(() => {
    firstField.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const digits = phone.replace(/[^\d]/g, '').replace(/^00/, '');
    if (name.trim().length < 2) {
      setError(labels.errors.name);
      return;
    }
    if (digits.length < 8 || digits.length > 15 || !/^\s*(\+|00)/.test(phone)) {
      setError(labels.errors.phone);
      return;
    }
    if (!consent) {
      setError(labels.errors.consent);
      return;
    }
    setError('');
    setSending(true);
    const eventId = newEventId();
    const attribution = getAttribution();
    const measurement = getConsent() === 'accepted';
    try {
      const response = await fetch('/api/sponsor-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: child.code,
          name: name.trim(),
          phone: phone.trim(),
          country: country.trim(),
          consent: true,
          language,
          event_id: eventId,
          measurement,
          utm_source: attribution.utm_source ?? '',
          utm_campaign: attribution.utm_campaign ?? '',
          utm_medium: attribution.utm_medium ?? '',
          gclid: attribution.gclid ?? '',
          ...(measurement ? { ...metaBrowserIds(), ga_client_id: gaClientId() } : {}),
          page_url: window.location.href,
          elapsed_ms: Date.now() - openedAt.current
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.ref) {
        throw new Error(String(response.status));
      }
      trackSponsorFormSent(child.code, language, eventId);
      setReference(data.ref);
    } catch {
      setError(labels.errors.server);
    } finally {
      setSending(false);
    }
  };

  const whatsappHref = whatsappLink(formatTemplate(content.sponsorLanding.whatsappMessageTemplate, { code: child.code }));

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-title"
        className="w-full sm:max-w-md max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <img src={child.image} alt="" width={56} height={56} className="w-14 h-14 rounded-xl object-cover bg-[#efe7d6]" />
            <div className="min-w-0">
              <h2 id="request-title" className="text-xl font-medium">{labels.title}</h2>
              <p className="text-sm text-foreground/60">
                {labels.childLabel}: {child.initials} · <span dir="ltr" className="font-mono">{child.code}</span>
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label={labels.close} className="p-2 -m-2 rounded-full hover:bg-black/5">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {reference ? (
          <div className="text-center py-4">
            <CheckCircle2 className="w-12 h-12 text-[#128C4A] mx-auto mb-3" aria-hidden="true" />
            <p className="text-xl font-medium mb-2">{labels.success.title}</p>
            <p className="text-foreground/70 mb-4">{labels.success.text}</p>
            <p className="text-sm text-foreground/60 mb-6">
              {labels.success.reference}: <span dir="ltr" className="font-mono font-semibold text-foreground">{reference}</span>
            </p>
            <p className="text-sm text-foreground/70 mb-3">{labels.success.appText}</p>
            <div className="flex justify-center">
              <AppStoreLinks placement="sponsor-request-done" language={language} size="sm" />
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <p className="text-sm text-foreground/70 leading-relaxed">{labels.intro}</p>
            <label className="block">
              <span className="block text-sm font-medium mb-1">{labels.nameLabel}</span>
              <input
                ref={firstField}
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                maxLength={100}
                className="w-full rounded-xl border border-black/15 px-4 py-3 focus:outline-none focus:border-[#e1a226]"
              />
            </label>
            <label className="block">
              <span className="block text-sm font-medium mb-1">{labels.phoneLabel}</span>
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                placeholder={labels.phonePlaceholder}
                maxLength={30}
                className="w-full rounded-xl border border-black/15 px-4 py-3 focus:outline-none focus:border-[#e1a226] text-start"
              />
            </label>
            <label className="block">
              <span className="block text-sm font-medium mb-1">{labels.countryLabel}</span>
              <input
                value={country}
                onChange={(event) => setCountry(event.target.value)}
                autoComplete="country-name"
                maxLength={60}
                className="w-full rounded-xl border border-black/15 px-4 py-3 focus:outline-none focus:border-[#e1a226]"
              />
            </label>
            <label className="flex gap-3 items-start text-sm">
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 w-4 h-4 accent-[#e1a226]" />
              <span className="text-foreground/80">{labels.consentLabel}</span>
            </label>
            {error ? (
              <p role="alert" className="text-sm text-[#b42318]">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={sending}
              className="w-full rounded-full bg-[#e1a226] hover:bg-[#c78f1f] text-white py-3.5 font-medium transition-colors disabled:opacity-60"
            >
              {sending ? labels.sending : labels.submit}
            </button>
            <div className="flex items-center gap-3 text-xs text-foreground/50">
              <span className="h-px flex-1 bg-black/10" />
              {labels.or}
              <span className="h-px flex-1 bg-black/10" />
            </div>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackSponsorRequest(child.code, language)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#128C4A] text-[#128C4A] hover:bg-[#128C4A]/5 py-3 font-medium"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              {labels.whatsappAlt}
            </a>
          </form>
        )}
      </div>
    </div>
  );
}
