export const header = {
  logoAlt: 'Trahom',
  homeLinkAria: 'Go to home',
  menuAria: {
    open: 'Open menu',
    close: 'Close menu'
  },
  languages: [
    { code: 'EN', label: 'English' },
    { code: 'AR', label: 'العربية' },
    { code: 'TR', label: 'Türkçe' }
  ],
  navItems: [
    { key: 'mission', label: 'Mission' },
    { key: 'impact', label: 'Impact' },
    { key: 'campaigns', label: 'Campaigns' },
    { key: 'contact', label: 'Contact' },
    { key: 'app', label: 'App' }
  ],
  allCampaignsLabel: 'All campaigns',
  currentCampaignsLabel: "Campaigns running now",
  socialMenuLabel: 'Our social media',
  topLinks: [
    { key: 'family-signup', label: 'Orphan Registration' },
    { key: 'sponsor-orphan', label: 'Sponsor an Orphan' }
  ],
  donateButton: 'Donate Now',
  sponsorButton: 'Sponsor an orphan',
  mobileFooterLinks: {
    privacy: 'Privacy Policy',
    terms: 'Terms of Service'
  }
} as const;
