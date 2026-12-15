import { HeartHandshake } from 'lucide-react';
import { content } from '../../content';
import { getPathForPage, type LanguageCode } from '../routes';

// "Want a lasting impact? Sponsor an orphan" — shown on the donation and campaigns pages and after a
// donation, linking to the sponsorship page.
export function SponsorInvite({ language, className = '' }: { language: string; className?: string }) {
  const labels = content.sponsorLanding.invite;
  return (
    <aside className={`rounded-3xl bg-[#103b51] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5 ${className}`}>
      <HeartHandshake className="w-10 h-10 text-[#e1a226] shrink-0" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="text-xl font-medium mb-1">{labels.title}</p>
        <p className="text-white/80 leading-relaxed">{labels.text}</p>
      </div>
      <a
        href={getPathForPage('sponsor', (language ?? 'EN') as LanguageCode)}
        className="inline-flex items-center justify-center rounded-full bg-[#e1a226] hover:bg-[#c78f1f] text-white px-7 py-3 font-semibold whitespace-nowrap"
      >
        {labels.cta}
      </a>
    </aside>
  );
}
