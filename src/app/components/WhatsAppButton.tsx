import { MessageCircle } from 'lucide-react';
import type { PageKey } from '../routes';
import { whatsappNumber } from '../routes';
import { content } from '../../content';

// Pages without the phone sponsor bar (see SponsorStickyBar): there the button sits at the very bottom.
const STICKY_BAR_HIDDEN_ON = ['sponsor', 'donate', 'family-signup'];
import { formatTemplate } from '../../content/utils';
import { trackWhatsAppClick } from '../tracking';

type WhatsAppButtonProps = {
  page: PageKey;
};

// Pages where a floating button would get in the way (the registration form's own buttons sit at the
// bottom of the embedded form on phones).
const HIDDEN_ON: PageKey[] = ['family-signup'];

// A floating WhatsApp button on every page. It opens a ready message ("I would like to sponsor an orphan")
// with the name of the page, and counts as a Lead in Meta and a whatsapp_click in Google Analytics.
export function WhatsAppButton({ page }: WhatsAppButtonProps) {
  if (HIDDEN_ON.includes(page)) {
    return null;
  }

  const labels = content.shared.whatsapp;
  // Every page opens WhatsApp with the same request, plus the page's name so the team knows where it came from.
  const pageNames = labels.pageNames as Record<string, string>;
  const message = formatTemplate(labels.sponsorTemplate, { page: pageNames[page] ?? page });
  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={labels.ariaLabel}
      title={labels.hint}
      onClick={() => {
        // Lets Google Tag Manager count chat starts per page, if a tag is set up for it.
        const layer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
        layer?.push({ event: 'whatsapp_click', page });
        trackWhatsAppClick(page);
      }}
      className={`fixed ${STICKY_BAR_HIDDEN_ON.includes(page) ? 'bottom-4 sm:bottom-6' : 'bottom-20 md:bottom-6'} end-4 sm:end-6 z-40 inline-flex items-center gap-2 rounded-full bg-[#128C4A] text-white shadow-lg shadow-black/20 px-4 py-3 sm:px-5 hover:bg-[#0f7a40] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#128C4A]/40 transition-colors print:hidden`}
    >
      <MessageCircle className="w-6 h-6 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline text-sm font-medium">{labels.label}</span>
    </a>
  );
}
