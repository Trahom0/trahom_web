import { useState, type FormEvent } from 'react';
import { CheckCircle2, HeartHandshake } from 'lucide-react';
import { content } from '../../content';
import { SponsorInvite } from './SponsorInvite';

// Shown on /donate after Stripe confirms the payment: thanks, then an optional request for a specific
// record of the donation (a photo, a short video, a name or dedication written at the distribution, or a
// short delivery message). The request is checked against the Stripe payment by /api/donation-note, kept
// on that payment in Stripe, and sent to the team, who follow it in the admin panel (طلبات التوثيق).

type DocOption = 'photo' | 'video' | 'dedication' | 'report';
const OPTIONS: DocOption[] = ['photo', 'video', 'dedication', 'report'];

export function DonationThanks({ sessionId, language }: { sessionId: string; language: string }) {
  const labels = content.donate.thanks;
  const [open, setOpen] = useState(Boolean(sessionId));
  const [chosen, setChosen] = useState<DocOption[]>([]);
  const [dedication, setDedication] = useState('');
  const [comment, setComment] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const toggle = (option: DocOption) =>
    setChosen((current) => (current.includes(option) ? current.filter((item) => item !== option) : [...current, option]));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const phoneDigits = whatsapp.replace(/[^\d]/g, '');
    if (!chosen.length && !comment.trim()) {
      setError(labels.errors.empty);
      return;
    }
    if (chosen.includes('dedication') && !dedication.trim()) {
      setError(labels.errors.dedication);
      return;
    }
    if (whatsapp.trim() && (!/^\s*(\+|00)/.test(whatsapp) || phoneDigits.length < 8 || phoneDigits.length > 17)) {
      setError(labels.errors.phone);
      return;
    }
    if (!consent) {
      setError(labels.errors.consent);
      return;
    }
    setError('');
    setSending(true);
    try {
      const response = await fetch('/api/donation-note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          options: chosen,
          dedication: chosen.includes('dedication') ? dedication.trim() : '',
          comment: comment.trim(),
          whatsapp: whatsapp.trim(),
          consent: true,
          language
        })
      });
      if (!response.ok) {
        throw new Error(String(response.status));
      }
      setDone(true);
    } catch {
      setError(labels.errors.server);
    } finally {
      setSending(false);
    }
  };

  const inputClass = 'w-full rounded-xl border border-black/15 bg-white px-4 py-3 focus:outline-none focus:border-[#e1a226]';

  return (
    <section className="mb-10 rounded-3xl bg-white border border-black/5 shadow-sm p-6 sm:p-8" aria-live="polite">
      <div className="flex items-start gap-4 mb-2">
        <CheckCircle2 className="w-9 h-9 text-[#128C4A] shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <h2 className="text-2xl font-medium mb-1">{labels.title}</h2>
          <p className="text-foreground/70 leading-relaxed">{labels.text}</p>
        </div>
      </div>

      {sessionId && open && !done ? (
        <form onSubmit={submit} noValidate className="mt-6 pt-6 border-t border-black/5 space-y-4">
          <div className="flex items-start gap-3">
            <HeartHandshake className="w-6 h-6 text-[#e1a226] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <h3 className="text-lg font-medium">{labels.docTitle}</h3>
              <p className="text-sm text-foreground/70 leading-relaxed">{labels.docText}</p>
            </div>
          </div>
          <fieldset className="grid gap-2 sm:grid-cols-2">
            <legend className="sr-only">{labels.docTitle}</legend>
            {OPTIONS.map((option) => (
              <label
                key={option}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-colors ${
                  chosen.includes(option) ? 'border-[#e1a226] bg-[#e1a226]/10' : 'border-black/10 hover:border-black/20'
                }`}
              >
                <input type="checkbox" checked={chosen.includes(option)} onChange={() => toggle(option)} className="w-4 h-4 accent-[#e1a226]" />
                <span className="text-sm">{labels.options[option]}</span>
              </label>
            ))}
          </fieldset>
          {chosen.includes('dedication') ? (
            <label className="block">
              <span className="block text-sm font-medium mb-1">{labels.dedicationLabel}</span>
              <input value={dedication} onChange={(event) => setDedication(event.target.value)} maxLength={60} placeholder={labels.dedicationPlaceholder} className={inputClass} />
            </label>
          ) : null}
          <label className="block">
            <span className="block text-sm font-medium mb-1">{labels.commentLabel}</span>
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={400}
              rows={3}
              placeholder={labels.commentPlaceholder}
              className={`${inputClass} resize-y`}
            />
          </label>
          <label className="block">
            <span className="block text-sm font-medium mb-1">{labels.whatsappLabel}</span>
            <input
              value={whatsapp}
              onChange={(event) => setWhatsapp(event.target.value)}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              maxLength={30}
              placeholder="+1 416 555 0123"
              className={`${inputClass} text-start`}
            />
          </label>
          <p className="text-xs text-foreground/60">{labels.privacyNote}</p>
          <label className="flex gap-3 items-start text-sm">
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 w-4 h-4 accent-[#e1a226]" />
            <span className="text-foreground/80">{labels.consentLabel}</span>
          </label>
          {error ? (
            <p role="alert" className="text-sm text-[#b42318]">
              {error}
            </p>
          ) : null}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={sending}
              className="rounded-full bg-[#e1a226] hover:bg-[#c78f1f] text-white px-8 py-3 font-medium transition-colors disabled:opacity-60"
            >
              {sending ? labels.sending : labels.submit}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full px-6 py-3 text-foreground/60 hover:bg-black/5">
              {labels.skip}
            </button>
          </div>
        </form>
      ) : null}

      {done ? <p className="mt-6 pt-6 border-t border-black/5 text-[#128C4A] font-medium">{labels.done}</p> : null}
      {!open || done ? <SponsorInvite language={language} className="mt-6" /> : null}
    </section>
  );
}
