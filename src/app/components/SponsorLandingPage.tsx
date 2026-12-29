import { useEffect, useState } from 'react';
import { MessageCircle, ShieldCheck } from 'lucide-react';
import { content } from '../../content';
import { formatTemplate } from '../../content/utils';
import { getPathForPage, type LanguageCode, type PageKey } from '../routes';
import { CONSENT_EVENT, trackKeyPageView, trackSponsorPageView, trackWhatsAppClick } from '../tracking';
import { PageLayout } from './PageLayout';
import { PrimaryButton } from './PrimaryButton';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { type Child, ChildCards, RequestSheet, useWaitingChildren, whatsappLink } from './SponsorChildren';

type Stats = { active_sponsorships: number | null; confirmed_deliveries: number | null; updated_at: string | null };

// The "Sponsor an orphan" landing page (/sponsor, /ar/sponsor): the page the ad campaigns open.
// Two steps for the visitor: choose a child, then send a name and WhatsApp number (or open WhatsApp).
// Kept light for phones: no animation library, six children only (/api/orphans?sample=6), small photos.

interface SponsorLandingPageProps {
  onNavigate?: (page: PageKey) => void;
  language?: string;
  onLanguageChange?: (language: string) => void;
}

export function SponsorLandingPage({ onNavigate, language, onLanguageChange }: SponsorLandingPageProps) {
  const page = content.sponsorLanding;
  const currentLanguage = (language ?? 'EN') as LanguageCode;
  const [stats, setStats] = useState<Stats | null>(null);
  const [selected, setSelected] = useState<Child | null>(null);
  const { children, failed: loadError } = useWaitingChildren(currentLanguage, { sample: 6 });
  // A link from a child's card elsewhere (/sponsor?child=CODE) opens that child's request directly.
  const [linkedCode] = useState(() => {
    if (typeof window === 'undefined') {
      return '';
    }
    return (new URLSearchParams(window.location.search).get('child') ?? '').replace(/[^\w-]/g, '').slice(0, 20);
  });
  const linked = useWaitingChildren(currentLanguage, { code: linkedCode, sample: 1, skip: !linkedCode });
  useEffect(() => {
    if (linkedCode && linked.children?.[0]) {
      setSelected(linked.children[0]);
    }
  }, [linkedCode, linked.children]);

  const pageWhatsapp = whatsappLink(
    formatTemplate(content.shared.whatsapp.sponsorTemplate, {
      page: (content.shared.whatsapp.pageNames as Record<string, string>).sponsor ?? 'sponsor'
    })
  );

  useEffect(() => {
    let active = true;
    fetch('/api/delivery-stats')
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { stats?: Stats | null } | null) => active && setStats(data?.stats ?? null))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  // ViewContent for Meta (and the matching GA4 event); sent again if the visitor accepts measurement later.
  useEffect(() => {
    trackKeyPageView('sponsor', currentLanguage);
  }, []);

  useEffect(() => {
    trackSponsorPageView(currentLanguage);
    const onConsent = () => trackSponsorPageView(currentLanguage);
    window.addEventListener(CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(CONSENT_EVENT, onConsent);
  }, [currentLanguage]);

  const numberFormat = new Intl.NumberFormat(currentLanguage === 'AR' ? 'ar' : 'en');
  const statItems = stats
    ? (['active_sponsorships', 'confirmed_deliveries'] as const)
        .filter((key) => stats[key] !== null)
        .map((key) => ({ key, value: numberFormat.format(stats[key] as number), label: page.transparency.statsLabels[key] }))
    : [];

  return (
    <PageLayout
      header={<SiteHeader onNavigate={onNavigate} activePage="sponsor-orphan" language={language} onLanguageChange={onLanguageChange} />}
      footer={<SiteFooter onNavigate={onNavigate} language={language} />}
    >
      {/* 1. One title, one sentence, two buttons. */}
      <section className="rounded-[28px] bg-[#103b51] text-white px-5 py-10 sm:px-10 sm:py-14 mb-12">
        <h1 className="text-3xl sm:text-5xl leading-tight tracking-tight max-w-3xl mb-5 [text-wrap:balance]">{page.hero.title}</h1>
        <p className="text-lg sm:text-xl text-white/80 leading-relaxed max-w-2xl mb-8">{page.hero.text}</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <PrimaryButton href="#children" size="lg" className="font-medium text-center">
            {page.hero.primaryCta}
          </PrimaryButton>
          <a
            href={pageWhatsapp}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick('sponsor')}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#128C4A] hover:bg-[#0f7a40] px-8 py-4 font-medium transition-colors"
          >
            <MessageCircle className="w-5 h-5" aria-hidden="true" />
            {page.hero.whatsappCta}
          </a>
        </div>
      </section>

      {/* 2. Three steps. */}
      <section className="mb-14" aria-labelledby="steps-title">
        <h2 id="steps-title" className="text-2xl sm:text-3xl tracking-tight mb-6">{page.steps.title}</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {page.steps.items.map((step, index) => (
            <li key={step.title} className="bg-white rounded-2xl p-6 border border-black/5 shadow-sm flex gap-4">
              <span className="shrink-0 w-9 h-9 rounded-full bg-[#e1a226] text-white font-semibold flex items-center justify-center" aria-hidden="true">
                {index + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-lg font-medium mb-1">{step.title}</h3>
                <p className="text-foreground/70 leading-relaxed">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. Six children, faces covered, initials only. */}
      <section id="children" className="mb-14 scroll-mt-40" aria-labelledby="children-title">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
          <div>
            <h2 id="children-title" className="text-2xl sm:text-3xl tracking-tight mb-2">{page.children.title}</h2>
            <p className="text-foreground/70">{page.children.text}</p>
          </div>
          <a href={`${getPathForPage('sponsor-orphan', currentLanguage)}#orphans`} className="text-sm font-semibold text-[#c78f1f] hover:underline shrink-0">
            {page.children.seeAll}
          </a>
        </div>
        {loadError ? (
          <p className="rounded-2xl bg-white border border-dashed border-black/15 p-6 text-center text-foreground/70">{page.children.error}</p>
        ) : (
          <ChildCards children={children} count={6} onSponsor={setSelected} />
        )}
      </section>

      {/* 4. Transparency: figures only when they come from Trahom Core. */}
      <section className="mb-14 rounded-[28px] bg-white border border-black/5 p-6 sm:p-10" aria-labelledby="transparency-title">
        <h2 id="transparency-title" className="text-2xl sm:text-3xl tracking-tight mb-5">{page.transparency.title}</h2>
        <ul className="space-y-3 mb-2">
          {page.transparency.points.map((point) => (
            <li key={point} className="flex gap-3 items-start">
              <ShieldCheck className="w-5 h-5 text-[#128C4A] shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-foreground/80 leading-relaxed">{point}</span>
            </li>
          ))}
        </ul>
        {statItems.length ? (
          <div className="mt-6 pt-6 border-t border-black/5">
            <p className="text-sm text-foreground/60 mb-3">{page.transparency.statsTitle}</p>
            <dl className="flex flex-wrap gap-8">
              {statItems.map((item) => (
                <div key={item.key}>
                  <dt className="text-sm text-foreground/60">{item.label}</dt>
                  <dd className="text-3xl font-semibold text-[#103b51]">{item.value}</dd>
                </div>
              ))}
            </dl>
            {stats?.updated_at ? (
              <p className="text-xs text-foreground/50 mt-3">
                {formatTemplate(page.transparency.updatedTemplate, {
                  date: new Date(stats.updated_at).toLocaleDateString(currentLanguage === 'AR' ? 'ar' : 'en', { dateStyle: 'medium' })
                })}
              </p>
            ) : null}
          </div>
        ) : null}
      </section>

      {/* 5. Short questions. */}
      <section className="mb-6" aria-labelledby="faq-title">
        <h2 id="faq-title" className="text-2xl sm:text-3xl tracking-tight mb-5">{page.faq.title}</h2>
        <div className="space-y-3">
          {page.faq.items.map((item) => (
            <details key={item.q} className="group rounded-2xl bg-white border border-black/5 p-5">
              <summary className="cursor-pointer font-medium list-none flex justify-between gap-4">
                {item.q}
                <span className="text-[#e1a226] group-open:rotate-45 transition-transform" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-foreground/70 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {selected ? <RequestSheet child={selected} language={currentLanguage} onClose={() => setSelected(null)} /> : null}
    </PageLayout>
  );
}

