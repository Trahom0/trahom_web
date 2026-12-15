export const donate = {
  // Shown after a successful donation: thanks, then an optional request for a specific record (documentation).
  "thanks": {
    "title": "Teşekkürler, bağışınız ulaştı",
    "text": "Makbuzunuz e-posta adresinize gönderilecek. Trahom’un Gazze ekibi bağışınızı ailelere elden teslim eder.",
    "docTitle": "Bağışınız için özel bir belge ister misiniz?",
    "docText": "Size uygun olanı seçin. Ekibimiz talebinizi saklar, dağıtımda üzerinde çalışır ve belgeyi size gönderir.",
    "options": {
      "photo": "Dağıtımdan bir fotoğraf",
      "video": "Dağıtımdan kısa bir video",
      "dedication": "Dağıtımda bir isim veya ithaf yazılması",
      "report": "Teslimatı doğrulayan kısa bir mesaj"
    },
    "dedicationLabel": "Yazılacak isim veya ithaf",
    "dedicationPlaceholder": "Örneğin: babamın adına veya … ailesi adına",
    "commentLabel": "Yorumunuz veya talebiniz (isteğe bağlı)",
    "commentPlaceholder": "Bilmemizi istediğiniz her şey",
    "whatsappLabel": "Belgeyi almak için WhatsApp numarası (isteğe bağlı, ülke koduyla)",
    "consentLabel": "Trahom’un talebimi saklamasını ve üzerinde çalışmasını kabul ediyorum.",
    "privacyNote": "Çocukların gizliliğini korumak için yüzleri belgelerde görünmez.",
    "submit": "Talebimi gönder",
    "sending": "Gönderiliyor…",
    "skip": "Hayır, teşekkürler",
    "done": "Talebinizi aldık. Ekibimiz üzerinde çalışacak ve belgeyi size gönderecek.",
    "errors": {
      "empty": "Bir belge türü seçin veya bir yorum yazın.",
      "dedication": "Lütfen isim veya ithafı yazın.",
      "consent": "Lütfen talebinizin saklanmasını kabul edin.",
      "phone": "Lütfen ülke koduyla geçerli bir WhatsApp numarası girin.",
      "server": "Talep gönderilemedi. Bize info@trahom.org adresinden yazabilirsiniz."
    }
  },
  status: {
    success: {
      title: 'Bağışınız için teşekkür ederiz',
      description: 'Bağışınız başarıyla alındı. Kısa süre içinde onay ve makbuz e-postası gönderilecektir.'
    },
    cancel: {
      title: 'Bağış iptal edildi',
      description: 'Herhangi bir tahsilat yapılmadı. Hazır olduğunuzda tekrar deneyebilirsiniz.'
    }
  },
  hero: {
    badge: 'Etki yaratın',
    title: 'Bağışınız, onurla ulaştığında etkili olur.',
    description: 'Bağış bir sayfa üzerindeki bir rakam değil, güvenle teslim edilen bir sorumluluktur. Yapabileceğinizi seçin; desteğinizi ailelerin gerçek ihtiyaçlarına ve en hızlı şekilde ulaştıracağız.'
  },
  form: {
    donationType: {
      title: 'Bağış türünü seçin',
      options: {
        oneTime: {
          label: 'Tek seferlik Bağış',
          description: 'Bir defaya mahsus bağış'
        },
        monthly: {
          label: 'Aylık',
          description: 'Sürekli Destek, Devamlılığa Katkı Sağlar'
        }
      }
    },
    amount: {
      title: 'Tutarı seçin',
      customPlaceholder: 'Özel tutar'
    },
    cause: {
      title: 'Bağış alanını seçin',
      items: [
        {
          id: 'winter-campaign',
          name: 'Kış desteği',
          description: 'Güvenli barınağı olmayan ve soğukla mücadele eden aileler için giysi, battaniye ve ısınma araçları.'
        },
        {
          id: 'water',
          name: 'Temiz su',
          description: 'İçme suyu sağlamak için saha projeleri.'
        },
        {
          id: 'food-security',
          name: 'Gıda güvenliği',
          description: 'YEtkilenen ailelere, çocuklar ve yaşlılara öncelik verilerek yemek ve gıda kolileri sağlanması.'
        },
        {
          id: 'orphan-sponsorship',
          name: 'Yetim sponsorluğu',
          description: 'Günlük ihtiyaçlar, eğitim ve sağlık takibini kapsayan sürekli bakım.'
        }
      ]
    },
    info: {
      title: 'Bilgileriniz',
      fields: {
        firstName: {
          label: 'Ad *',
          placeholder: ''
        },
        lastName: {
          label: 'Soyad *',
          placeholder: ''
        },
        email: {
          label: 'E-posta adresi *',
          placeholder: ''
        },
        phone: {
          label: 'Telefon numarası',
          placeholder: ''
        }
      }
    },
    submit: {
      loadingLabel: 'Güvenli ödeme sayfasına yönlendiriliyorsunuz...',
      defaultTemplate: 'Güvenli ödemeye geç ${{amount}}'
    },
    errors: {
      invalidAmount: 'Lütfen geçerli bir bağış tutarı girin.',
      tooLarge: '25.000 doların üzerindeki bağışlar için lütfen info@trahom.org adresinden bize ulaşın.',
      startCheckout: 'Ödeme işlemi başlatılamadı. Lütfen tekrar deneyin.',
      missingCheckoutUrl: 'Ödeme bağlantısı şu anda kullanılamıyor.',
      default: 'İşlem tamamlanamadı. Lütfen tekrar deneyin.'
    }
  },
  impact: {
    examples: [
      { amount: 25, impact: 'Aileler için hazır öğünlerin ulaştırılmasına katkı sağlar.' },
      { amount: 50, impact: 'Acil gıda paketlerinin dağıtımını destekler.' },
      { amount: 100, impact: 'Bir yetim çocuğun düzenli takibini mümkün kılar.' },
      { amount: 250, impact: 'Temiz suya erişimi genişletmeye yardımcı olur.' },
      { amount: 500, impact: 'Yerinden edilmiş bir ailenin kışı sıcak geçirmesine yardımcı olur.' },
      { amount: 1000, impact: 'Acil sağlık müdahalesi ya da nakit desteğe katkı sağlar.' }
    ],
    fallback: 'Her katkının bir karşılığı vardır'
  },
  summary: {
    title: 'Bağış özeti',
    labels: {
      type: 'Tür',
      amount: 'Tutar',
      frequency: 'Sıklık',
      impact: 'Bağışınızın etkisi'
    },
    typeLabels: {
      oneTime: 'Tek seferlik',
      monthly: 'Aylık'
    },
    securityBadges: ['Güvenli ödeme', 'Veri güvenliği']
  },
  trust: {
    title: 'Neden Trahom?',
    items: [
      'Desteğin mümkün olduğunca sahaya yönlendirilmesi',
      'Şeffaf raporlama ve düzenli takip',
      'Toplulukla birlikte yürütülen çalışmalar'
    ]
  },
  stats: {
    title: 'Bağışların sahadaki karşılığı',
    items: [
      { number: '300 bin+', label: 'Toplam ulaşılan kişi' },
      { number: '160 bin+', label: 'Dağıtılan öğün' },
      { number: '3.375+', label: 'Yetim sponsorluğu' }
    ]
  }
} as const;
