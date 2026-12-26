export const campaigns = {
  // «Campaigns running now»: which ones are running is chosen in the admin panel (/admin).
  "current": {
    "title": "حملات جارية حالياً",
    "text": "حملات يعمل عليها فريق تراحم في غزة هذه الأيام. تبرعك لأيٍّ منها يصل إلى توزيعاتها الجارية.",
    "badge": "جارية الآن",
    "sinceTemplate": "منذ {{date}}",
    "allTitle": "كل الحملات"
  },
  "hero": {
    "title": "الحملات الجارية",
    "description": "حملاتنا تنطلق من الواقع، وتصل إلى حيث يكون العون أكثر أثرًا، مع متابعة تضمن الأمانة."
  },
  "stats": {
    "activeLabel": "حملات جارية",
    "totalRaised": {
      "number": "150+",
      "label": "الحملات المنفذة"
    },
    "activeDonors": {
      "number": "4,050+",
      "label": "أسرة وصلها دعم الشتاء"
    },
    "peopleHelped": {
      "number": "300 ألف+",
      "label": "عدد المستفيدين"
    }
  },
  "filter": {
    "title": "تصفية حسب الفئة",
    "allLabel": "الكل"
  },
  "items": [
    {
      "id": "winter-campaign",
      "title": "حملة الشتاء",
      "description": "توفير الدفء للأسر التي تواجه البرد دون مأوى آمن، عبر الملابس والأغطية ووسائل التدفئة الأساسية.",
      "goal": "$120,000",
      "percentage": 56,
      "primaryBadge": "دعم مباشر لأكثر من 4,050 أسرة",
      "color": "bg-[#F5A623]",
      "category": "إغاثة طارئة"
    },
    {
      "id": "water",
      "title": "المياه النظيفة",
      "description": "توفير مياه آمنة عبر 450+ حملة توزيع و7 آبار مُصلحة/مُنشأة في المناطق التي تفتقر إلى الوصول.",
      "goal": "$180,000",
      "percentage": 17,
      "primaryBadge": "أكثر من 190 ألف مستفيد",
      "color": "bg-[#A8D5E2]",
      "category": "المياه والصرف الصحي"
    },
    {
      "id": "food-security",
      "title": "برنامج الأمن الغذائي",
      "description": "إيصال وجبات منتظمة وطرود غذائية للأسر التي تعيش الفقدان والنزوح، مع إعطاء الأولوية للأطفال وكبار السن.",
      "goal": "$175,000",
      "percentage": 75,
      "primaryBadge": "أكثر من 160 ألف وجبة قُدّمت",
      "color": "bg-[#A8D5E2]",
      "category": "الأمن الغذائي"
    },
    {
      "id": "orphan-sponsorship",
      "title": "كفالة الأيتام",
      "description": "رعاية متواصلة للأطفال الذين فقدوا السند، تشمل الاحتياجات اليومية، والتعليم، والمتابعة الصحية، بما يصون الكرامة ويؤمّن الاستقرار.",
      "goal": "$1.25M",
      "percentage": 2,
      "primaryBadge": "أكثر من 3,375 طفلًا تحت رعاية مباشرة",
      "color": "bg-[#4A90E2]",
      "category": "التعليم",
      "sponsorCta": true
    }
  ],
  "cta": {
    "title": "هل تحتار في اختيار الحملة؟",
    "description": "يمكنك التبرّع تبرعًا عامًا، ونوجّه الأمانة حيث تكون الحاجة أشدّ وبأثر أوسع.",
    "buttonLabel": "تبرع عام"
  }
} as const;
