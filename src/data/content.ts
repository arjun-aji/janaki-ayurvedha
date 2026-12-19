import { FAQItem, Testimonial } from '@/types/store';

/**
 * Minimal structural fallback only — live store details, hero slides,
 * testimonials, and FAQs are stored in MongoDB (`site_settings` collection)
 * and edited via `/admin`.
 */
export const STORE_INFO = {
  name: 'Janaki Ayurvedha Store',
  subtitle: 'Oushadhi',
  legacy: '',
  location: '',
  shortLocation: '',
  phoneDisplay: '',
  phoneRaw: '',
  email: '',
  storeImage: 'https://pub-a948265a0c83439785a702f698d4b25b.r2.dev/site/store-shop.webp',
  whatsappUrl: 'https://wa.me/918129156167',
  timingsPlaceholder: [] as Array<{ day: string; hours: string }>,
  licencePlaceholders: [] as Array<{ label: string; value: string }>
};

export const WHY_CHOOSE_US: Array<{ id: string; title: string; description: string }> = [];

export const SAMPLE_TESTIMONIALS: Testimonial[] = [];

export const AYURVEDA_FAQS: FAQItem[] = [];
