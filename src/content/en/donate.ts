export const donate = {
  // Shown after a successful donation: thanks, then an optional request for a specific record (documentation).
  "thanks": {
    "title": "Thank you, your donation has arrived",
    "text": "A receipt is on its way to your email. Trahom’s team in Gaza delivers your donation hand to hand to families.",
    "docTitle": "Would you like a specific record of your donation?",
    "docText": "Choose what suits you. Our team keeps your request, works on it during the distribution, and sends you the record.",
    "options": {
      "photo": "A photo from the distribution",
      "video": "A short video from the distribution",
      "dedication": "A name or dedication written at the distribution",
      "report": "A short message confirming delivery"
    },
    "dedicationLabel": "The name or dedication to write",
    "dedicationPlaceholder": "For example: in my father’s name, or the … family",
    "commentLabel": "Your comment or request (optional)",
    "commentPlaceholder": "Anything you would like us to know",
    "whatsappLabel": "WhatsApp number to receive the record (optional, with country code)",
    "consentLabel": "I agree that Trahom keeps my request and works on it.",
    "privacyNote": "To protect children’s privacy, their faces do not appear in the records.",
    "submit": "Send my request",
    "sending": "Sending…",
    "skip": "No, thank you",
    "done": "We received your request. Our team will work on it and send you the record.",
    "errors": {
      "empty": "Choose a type of record or write a comment.",
      "dedication": "Please write the name or dedication.",
      "consent": "Please agree that we keep your request.",
      "phone": "Please enter a valid WhatsApp number with the country code.",
      "server": "The request could not be sent. You can write to us at info@trahom.org."
    }
  },
  status: {
    success: {
      title: 'Thank you for your donation!',
      description: 'A confirmation email and receipt will be sent shortly.'
    },
    cancel: {
      title: 'Donation canceled',
      description: "No charge was made. You can try again whenever you're ready."
    }
  },
  hero: {
    badge: 'Make an Impact',
    title: 'Your Generosity Changes Lives',
    description: "Every donation helps us provide essential services to communities in need. Choose your contribution level and see the direct impact you'll make."
  },
  form: {
    donationType: {
      title: 'Choose Donation Type',
      options: {
        oneTime: {
          label: 'One-Time',
          description: 'Single donation'
        },
        monthly: {
          label: 'Monthly',
          description: 'Recurring support'
        }
      }
    },
    amount: {
      title: 'Select Amount',
      customPlaceholder: 'Custom amount'
    },
    cause: {
      title: 'Choose a Cause',
      items: [
        {
          id: 'winter-campaign',
          name: 'Winter Campaign',
          description: 'Deliver warm clothing, blankets, and heating supplies to families in need.'
        },
        {
          id: 'water',
          name: 'Clean Water',
          description: 'Build wells and water purification systems in communities without access.'
        },
        {
          id: 'food-security',
          name: 'Food Security Program',
          description: 'Providing meals and food support to families facing loss and displacement.'
        },
        {
          id: 'orphan-sponsorship',
          name: 'Orphan Sponsorship',
          description: 'Provide education, healthcare, and a loving home for orphaned children.'
        }
      ]
    },
    info: {
      title: 'Your Information',
      fields: {
        firstName: {
          label: 'First Name *',
          placeholder: ''
        },
        lastName: {
          label: 'Last Name *',
          placeholder: ''
        },
        email: {
          label: 'Email Address *',
          placeholder: ''
        },
        phone: {
          label: 'Phone Number',
          placeholder: ''
        }
      }
    },
    submit: {
      loadingLabel: 'Redirecting to Stripe...',
      defaultTemplate: 'Continue to Secure Checkout ${{amount}}'
    },
    errors: {
      invalidAmount: 'Please enter a valid donation amount.',
      tooLarge: 'For donations above $25,000, please contact us at info@trahom.org.',
      startCheckout: 'Unable to start checkout.',
      missingCheckoutUrl: 'Stripe checkout URL is missing.',
      default: 'Unable to start checkout.'
    }
  },
  impact: {
    examples: [
      { amount: 25, impact: 'Can help provide ready meals for families with nothing to cook.' },
      { amount: 50, impact: 'Can support emergency food parcels distributed by need.' },
      { amount: 100, impact: 'Helps keep an orphaned child’s regular follow-up going.' },
      { amount: 250, impact: 'Helps expand access to clean drinking water.' },
      { amount: 500, impact: 'Helps keep a displaced family warm through winter.' },
      { amount: 1000, impact: 'Contributes to urgent medical care or cash assistance.' }
    ],
    fallback: 'Every contribution makes a difference'
  },
  summary: {
    title: 'Donation Summary',
    labels: {
      type: 'Type',
      amount: 'Amount',
      frequency: 'Frequency',
      impact: 'Your Impact'
    },
    typeLabels: {
      oneTime: 'One-time',
      monthly: 'Monthly'
    },
    securityBadges: ['100% secure payment', '256-bit encryption']
  },
  trust: {
    title: 'Why Give to Trahom?',
    items: [
      '90% of funds go directly to programs',
      'Transparent reporting and impact tracking',
      'On the ground in Gaza since 2024'
    ]
  },
  stats: {
    title: 'Your Donations at Work',
    items: [
      { number: '300k+', label: 'Total Reach' },
      { number: '160k+', label: 'Ready Meals Served' },
      { number: '3,375+', label: 'Orphan Sponsorships' }
    ]
  }
} as const;
