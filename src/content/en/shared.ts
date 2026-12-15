export const shared = {
  imageFallbackAlt: 'Error loading image',
  campaignCard: {
    donateLabel: 'Donate Now',
    sponsorLabel: 'Sponsor',
    raisedTemplate: '{{amount}} raised',
    fundedTemplate: '{{percent}}% Funded',
    imageAltTemplate: 'Gaza humanitarian aid campaign: {{title}}'
  },
  relatedLinks: {
    title: 'Explore more',
    description: 'Learn about our mission, impact, and active campaigns in Gaza.'
  },
  appPromo: {
    title: 'Get the Trahom app',
    text: 'Sponsor an orphan and follow the sponsorship from your phone.',
    googlePlay: 'Google Play',
    appStore: 'App Store',
    appStoreSoon: 'iPhone version: coming to the App Store in a few days',
    close: 'Close',
    stripTitle: 'Sponsor an orphan and follow the sponsorship in the Trahom app',
    stripText: 'Free on Android and iPhone.'
  },
  whatsapp: {
    label: 'Chat with us',
    ariaLabel: 'Chat with the Trahom team on WhatsApp',
    hint: 'WhatsApp — we reply Sunday to Thursday, 9:00–16:00 (Gaza time)',
    sponsorTemplate: "I would like to sponsor an orphan (page: {{page}})",
    pageNames: {
      "home": "Home",
      "mission": "Mission",
      "impact": "Impact",
      "campaigns": "Campaigns",
      "contact": "Contact",
      "donate": "Donate",
      "gallery": "Gallery",
      "careers": "Careers",
      "family-signup": "Orphan registration",
      "sponsor-orphan": "Sponsor an orphan",
      "sponsor": "Sponsor page",
      "app": "App",
      "privacy": "Privacy policy",
      "terms": "Terms",
      "not-found": "Page not found"
    }
  },
  consent: {
    title: 'Privacy choices',
    text: 'With your permission we use Meta (Facebook) and Google to measure our awareness campaigns. They never see what you type in our forms.',
    policyLink: 'Privacy policy',
    accept: 'Allow',
    decline: 'No thanks'
  },
  promoBar: {
    message: 'Winter is coming to Gaza: give a family warmth',
    ctaLabel: 'Donate now',
    // Alternates with the campaign message above.
    sponsorMessage: "Sponsor an orphan in Gaza and follow your sponsorship yourself",
    sponsorCtaLabel: "Choose a child",
    // The button fixed at the bottom of the screen on phones.
    stickyLabel: "Sponsor an orphan — choose a child"
  },
  "notFound": {
    "title": "This page could not be found",
    "description": "The link may be broken, or the page may have moved. You can head back to the homepage or support families in Gaza right now.",
    "homeLabel": "Back to homepage",
    "donateLabel": "Donate now"
  }
} as const;
