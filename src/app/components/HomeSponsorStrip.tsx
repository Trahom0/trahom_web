import { useState } from 'react';
import { content } from '../../content';
import { getPathForPage, type LanguageCode } from '../routes';
import { type Child, ChildCards, RequestSheet, useWaitingChildren } from './SponsorChildren';

// Homepage: four real children waiting for a sponsor (faces covered, initials only), right under the
// hero. "Sponsor now" opens the request on the spot; the link goes to the full sponsorship page.
export function HomeSponsorStrip({ language }: { language: string }) {
  const currentLanguage = (language ?? 'EN') as LanguageCode;
  const labels = content.sponsorLanding.children;
  const { children, failed } = useWaitingChildren(currentLanguage, { sample: 4 });
  const [selected, setSelected] = useState<Child | null>(null);

  if (failed || (children && children.length === 0)) {
    return null;
  }

  return (
    <section className="mb-14" aria-labelledby="home-children-title">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-5">
        <div className="min-w-0">
          <h2 id="home-children-title" className="text-3xl sm:text-4xl tracking-tight mb-2 [text-wrap:balance]">
            {labels.title}
          </h2>
          <p className="text-foreground/70">{labels.text}</p>
        </div>
        <a href={getPathForPage('sponsor', currentLanguage)} className="text-sm font-semibold text-[#c78f1f] hover:underline shrink-0">
          {labels.seeAll}
        </a>
      </div>
      <ChildCards children={children} count={4} onSponsor={setSelected} columns="grid-cols-2 lg:grid-cols-4" />
      {selected ? <RequestSheet child={selected} language={currentLanguage} onClose={() => setSelected(null)} /> : null}
    </section>
  );
}
