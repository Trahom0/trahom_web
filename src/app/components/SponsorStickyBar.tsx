import { HeartHandshake } from 'lucide-react';
import { content } from '../../content';
import { getPathForPage, type LanguageCode, type PageKey } from '../routes';

// Phones only: a wide "Sponsor an orphan — choose a child" button fixed at the bottom of the screen on
// every page, so the way to sponsorship is always one tap away. Hidden where it would compete with the
// page's own form (the sponsorship page itself, donation, orphan registration).
const HIDDEN_ON: PageKey[] = ['sponsor', 'donate', 'family-signup'];

export function SponsorStickyBar({ page, language }: { page: PageKey; language: string }) {
  if (HIDDEN_ON.includes(page)) {
    return null;
  }
  return (
    <>
      {/* Room at the end of the page, so the bar never covers the footer's last lines. */}
      <div className="md:hidden h-20" aria-hidden="true" />
      <div
      className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur border-t border-black/10 px-3 pt-2 print:hidden"
      style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <a
        href={getPathForPage('sponsor', (language ?? 'EN') as LanguageCode)}
        className="flex items-center justify-center gap-2 w-full rounded-full bg-[#e1a226] hover:bg-[#c78f1f] text-white py-3 font-semibold shadow-sm"
      >
        <HeartHandshake className="w-5 h-5" aria-hidden="true" />
        {content.shared.promoBar.stickyLabel}
      </a>
      </div>
    </>
  );
}
