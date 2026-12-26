export const header = {
  logoAlt: 'Trahom',
  homeLinkAria: 'Ana sayfaya git',
  menuAria: {
    open: 'Menüyü aç',
    close: 'Menüyü kapat'
  },
  languages: [
    { code: 'EN', label: 'English' },
    { code: 'AR', label: 'العربية' },
    { code: 'TR', label: 'Türkçe' }
  ],
  navItems: [
    { key: 'mission', label: 'Misyon' },
    { key: 'impact', label: 'Etki' },
    { key: 'campaigns', label: 'Kampanyalar' },
    { key: 'contact', label: 'İletişim' },
    { key: 'app', label: 'Uygulama' }
  ],
  allCampaignsLabel: 'Tüm kampanyalar',
  currentCampaignsLabel: "Şu an süren kampanyalar",
  socialMenuLabel: 'Sosyal medya',
  topLinks: [
    { key: 'family-signup', label: 'Yetim Kaydı' },
    { key: 'sponsor-orphan', label: 'Yetim Sponsorluğu' }
  ],
  donateButton: 'Şimdi bağış yap',
  sponsorButton: 'Yetime sponsor ol',
  mobileFooterLinks: {
    privacy: 'Gizlilik Politikası',
    terms: 'Kullanım Şartları'
  }
} as const;
