// Turkish translation pending: English text for now.
// The "Sponsor an orphan" landing page (/sponsor), the page the Meta and Google Ads campaigns link to.
// Rules: no figure that does not come from Trahom's own system, children shown only with covered faces and
// initials, no ID numbers, humanitarian wording.
export const sponsorLanding = {
  hero: {
    title: 'Sponsor an orphan in Gaza and follow your support yourself',
    text: 'Your sponsorship is delivered hand to hand to the child and their family, and you follow every delivery in the Trahom app.',
    primaryCta: 'Sponsor now',
    whatsappCta: 'Chat on WhatsApp'
  },
  steps: {
    title: 'Three steps',
    items: [
      { title: 'Choose an orphan', text: 'Browse children who are registered, verified and waiting for a sponsor.' },
      { title: 'Receive their documents', text: 'Our team sends you the child’s verified file on WhatsApp.' },
      { title: 'Follow your sponsorship', text: 'See each delivery confirmed and stay in touch through the Trahom app.' }
    ]
  },
  children: {
    title: 'Children waiting for a sponsor',
    text: 'Faces are covered and only initials are shown, to protect each child’s privacy.',
    ageTemplate: '{{age}} years old',
    codeLabel: 'Code',
    fallbackLine: 'Waiting for a sponsor',
    cta: 'Sponsor now',
    seeAll: 'See all children',
    loading: 'Loading…',
    error: 'We could not load the children right now. You can still reach us on WhatsApp.'
  },
  form: {
    title: 'Sponsorship request',
    childLabel: 'Child',
    intro: 'Leave your name and WhatsApp number. Our team will send you the child’s documents and explain the next step.',
    nameLabel: 'Your name',
    phoneLabel: 'WhatsApp number (with country code)',
    phonePlaceholder: '+1 416 555 0123',
    countryLabel: 'Country (optional)',
    consentLabel: 'I agree that Trahom contacts me about this sponsorship.',
    submit: 'Send request',
    sending: 'Sending…',
    or: 'or',
    whatsappAlt: 'Send the request on WhatsApp instead',
    close: 'Close',
    errors: {
      name: 'Please enter your name.',
      phone: 'Please enter a WhatsApp number with the country code.',
      consent: 'Please tick the box so we can contact you.',
      server: 'The request could not be sent. Please try again or use WhatsApp.'
    },
    success: {
      title: 'Your request has been received',
      text: 'Our team will contact you on WhatsApp and send you the child’s documents.',
      reference: 'Request number',
      appText: 'Get the Trahom app to follow your sponsorship.'
    }
  },
  transparency: {
    title: 'Transparency',
    points: [
      'Trahom is a humanitarian organization registered in Ontario, Canada.',
      'Each sponsorship is delivered hand to hand, and every delivery is recorded in our system.',
      'You receive a confirmation of each delivery in the Trahom app.'
    ],
    statsTitle: 'From Trahom’s delivery system',
    statsLabels: { active_sponsorships: 'Active sponsorships', confirmed_deliveries: 'Confirmed deliveries' },
    updatedTemplate: 'Last updated {{date}}'
  },
  faq: {
    title: 'Questions',
    items: [
      {
        q: 'How do I pay?',
        a: 'Monthly, by bank card on a secure payment page. Our team explains the payment options when they contact you.'
      },
      {
        q: 'Can I stop the sponsorship?',
        a: 'Yes, at any time. Tell our team on WhatsApp or by email, with no commitment.'
      },
      {
        q: 'How do updates reach me?',
        a: 'Through the Trahom app: a confirmation of each delivery and news about the child, with direct contact.'
      }
    ]
  },
  // A short invitation shown on the donation and campaigns pages and after a donation.
  invite: { title: "Want a lasting impact?", text: "Sponsor an orphan: your sponsorship is delivered hand to hand, and you follow every delivery in the Trahom app.", cta: "Choose a child" },
  whatsappMessageTemplate: "Merhaba, Trahom aracılığıyla {{code}} kodlu yetimin sponsorluğu hakkında bilgi almak istiyorum"
} as const;
