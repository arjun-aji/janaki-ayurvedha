import { FAQItem, Testimonial } from '@/types/store';

export const STORE_INFO = {
  name: 'Janaki Ayurvedha Store',
  subtitle: 'Oushadhi',
  legacy: 'Rooted in the legacy of Janaki Ayurvedic Store — Since 1992, Founded by Sri. Pushparajan',
  location:
    'VMC XVIII 29 (2), Near Varkala Radhakrishnan Square, Varkala P.O., 695141, Thiruvananthapuram, Kerala, India',
  shortLocation: 'Varkala, Thiruvananthapuram, Kerala',
  phoneDisplay: '+91 81291 56167',
  phoneRaw: '918129156167',
  email: 'contact@indiaayurvedastore.com',
  storeImage: '/assets/store-shop.webp',
  whatsappUrl:
    'https://wa.me/918129156167?text=Namaste%20Janaki%20Ayurvedha%20Store%2C%20I%20would%20like%20to%20enquire%20about%20Ayurvedic%20products.',
  timingsPlaceholder: [
    { day: 'Monday – Saturday', hours: '9:00 AM – 8:00 PM (Confirm store hours with client)' },
    { day: 'Sunday', hours: '10:00 AM – 2:00 PM (Confirm store hours with client)' }
  ],
  licencePlaceholders: [
    {
      label: 'Retail Pharmacy / Store Registration',
      value: 'To be updated with client-supplied registration details'
    },
    {
      label: 'Ayurveda Drug Licence Number',
      value: 'To be updated with client-supplied licence number'
    },
    {
      label: 'Authorized Dealerships',
      value: 'Authorized Dealer of Shree Dhootapapeshwar Ltd. since 2003 & leading Kerala Oushadhi houses'
    }
  ]
};

export const WHY_CHOOSE_US = [
  {
    id: 'since-1992',
    title: 'Trusted Legacy Since 1992',
    description:
      'Rooted in Janaki Ayurvedic Store founded by Sri. Pushparajan in Varkala, Kerala, serving families for over three decades.'
  },
  {
    id: 'kerala-brands',
    title: '16 Authentic Ayurvedic Brands',
    description:
      'Curated classical formulations from Vaidyaratnam, Oushadhi, Sreedhareeyam, Nagarjuna, Santhigiri, SNA Oushadhasala, Dhootapapeshwar, and more.'
  },
  {
    id: 'authorized-dealer',
    title: 'Direct & Authorized Sourcing',
    description:
      'Authorized dealer relationships (including Shree Dhootapapeshwar since 2003) ensuring genuine, batch-checked formulations.'
  },
  {
    id: 'personal-support',
    title: 'Direct Varkala Store Support',
    description:
      'Reach our team directly on +91 81291 56167 or WhatsApp for stock availability, pack formats, and store pickup.'
  }
];

export const SAMPLE_TESTIMONIALS: Testimonial[] = [
  {
    id: 'rev-1',
    author: 'Meera Nair',
    location: 'Varkala, Kerala',
    quote:
      'Sample review placeholder: Reliable local Oushadhi store for finding Vaidyaratnam, Oushadhi, and Sreedhareeyam formulations in one place.',
    rating: 5,
    isSample: true
  },
  {
    id: 'rev-2',
    author: 'Aravind Menon',
    location: 'Thiruvananthapuram',
    quote:
      'Sample review placeholder: Clean packaging, prompt WhatsApp confirmation on stock availability, and genuine classical preparations.',
    rating: 5,
    isSample: true
  },
  {
    id: 'rev-3',
    author: 'Lakshmi Krishnan',
    location: 'Kollam, Kerala',
    quote:
      'Sample review placeholder: Easy to browse by heritage brand and pick up our traditional arishtams, kashayams, and monsoon kanji kits.',
    rating: 5,
    isSample: true
  }
];

export const AYURVEDA_FAQS: FAQItem[] = [
  {
    id: 'faq-1',
    question: 'What does "Oushadhi" mean at Janaki Ayurvedha Store?',
    answer:
      'In Kerala’s Ayurvedic tradition, Oushadhi refers to botanical medicinal preparations and apothecary dispensaries dedicated to classical herbal formulations, including preparations from The Pharmaceutical Corporation (IM) Kerala Limited.'
  },
  {
    id: 'faq-2',
    question: 'How do I choose between different Ayurvedic brands?',
    answer:
      'Different Vaidyasalas such as Vaidyaratnam, Oushadhi, Nagarjuna, SNA Oushadhasala, Santhigiri, and Sreedhareeyam follow distinct Kerala preparation lineages. If you follow a practitioner’s prescription, select the exact brand and formulation specified.'
  },
  {
    id: 'faq-3',
    question: 'Are the indications and educational articles on this website medical advice?',
    answer:
      'No. Product information and Ayurveda Knowledge articles are provided for educational awareness and reflect traditional Ayurvedic context. Always read the physical product packaging and consult a qualified Ayurvedic physician before starting any regimen.'
  },
  {
    id: 'faq-4',
    question: 'Can I enquire about product stock before visiting the Varkala store?',
    answer:
      'Yes! You can call +91 81291 56167, email contact@indiaayurvedastore.com, or tap any WhatsApp Enquiry button to confirm stock and pack sizes.'
  }
];
