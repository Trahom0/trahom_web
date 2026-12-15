export const shared = {
  imageFallbackAlt: 'Görsel yüklenirken hata oluştu',
  campaignCard: {
    donateLabel: 'Bağış yap',
    sponsorLabel: 'Sponsor ol',
    raisedTemplate: '{{amount}} toplandı',
    fundedTemplate: '%{{percent}} tamamlandı',
    imageAltTemplate: 'Gazze insani yardım kampanyası: {{title}}'
  },
  relatedLinks: {
    title: 'Daha fazlasını keşfedin',
    description: 'Gazze’deki misyonumuz, etkimiz ve devam eden kampanyalarımız hakkında bilgi alın.'
  },
  appPromo: {
    title: 'Trahom uygulamasını indirin',
    text: 'Bir yetime sponsor olun ve sponsorluğunuzu telefonunuzdan takip edin.',
    googlePlay: 'Google Play',
    appStore: 'App Store',
    appStoreSoon: 'iPhone sürümü: birkaç gün içinde App Store’da',
    close: 'Kapat',
    stripTitle: 'Trahom uygulamasıyla bir yetime sponsor olun ve takip edin',
    stripText: 'Android ve iPhone’da ücretsiz.'
  },
  whatsapp: {
    label: 'Bize yazın',
    ariaLabel: 'Trahom ekibiyle WhatsApp üzerinden yazışın',
    hint: 'WhatsApp — Pazar–Perşembe, 09:00–16:00 (Gazze saati) arasında yanıt veriyoruz',
    sponsorTemplate: "Bir yetime sponsor olmak istiyorum (sayfa: {{page}})",
    pageNames: {
      "home": "Ana sayfa",
      "mission": "Misyon",
      "impact": "Etki",
      "campaigns": "Kampanyalar",
      "contact": "İletişim",
      "donate": "Bağış",
      "gallery": "Galeri",
      "careers": "Kariyer",
      "family-signup": "Yetim kaydı",
      "sponsor-orphan": "Yetim sponsorluğu",
      "sponsor": "Sponsorluk sayfası",
      "app": "Uygulama",
      "privacy": "Gizlilik politikası",
      "terms": "Koşullar",
      "not-found": "Sayfa bulunamadı"
    }
  },
  consent: {
    title: 'Gizlilik tercihleri',
    text: 'İzninizle, farkındalık kampanyalarımızı ölçmek için Meta (Facebook) ve Google’ı kullanıyoruz. Formlarımıza yazdıklarınızı asla görmezler.',
    policyLink: 'Gizlilik politikası',
    accept: 'İzin ver',
    decline: 'Hayır, teşekkürler'
  },
  promoBar: {
    message: 'Gazze’ye kış geliyor: bir aileye sıcaklık hediye edin',
    ctaLabel: 'Şimdi bağış yapın',
    // Alternates with the campaign message above.
    sponsorMessage: "Gazze'de bir yetime sponsor olun ve sponsorluğunuzu kendiniz takip edin",
    sponsorCtaLabel: "Bir çocuk seçin",
    // The button fixed at the bottom of the screen on phones.
    stickyLabel: "Yetime sponsor olun — bir çocuk seçin"
  },
  "notFound": {
    "title": "Bu sayfa bulunamadı",
    "description": "Bağlantı hatalı olabilir veya sayfa taşınmış olabilir. Ana sayfaya dönebilir ya da Gazze’deki ailelere şimdi destek olabilirsiniz.",
    "homeLabel": "Ana sayfaya dön",
    "donateLabel": "Şimdi bağış yap"
  }
} as const;
