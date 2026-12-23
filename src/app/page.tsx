import type { Metadata } from 'next';
import { HomeClient } from '@/components/HomeClient';
import { getAllBrands, getAllProductSummaries, getSiteSettings } from '@/lib/cmsStore';
import { buildCanonicalUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'India Ayurveda Store — Ancient Ayurveda Wellness | Janaki Ayurvedha Store',
  description:
    'Shop authentic Ayurvedic formulations from Vaidyaratnam, Oushadhi, Sreedhareeyam, Nagarjuna, Santhigiri, SNA Oushadhasala, Dhootapapeshwar, and Himalaya at India Ayurveda Store (physical store: Janaki Ayurvedha Store, Varkala).',
  alternates: {
    canonical: buildCanonicalUrl('/')
  }
};

export default async function HomePage() {
  const [products, brands, settings] = await Promise.all([
    getAllProductSummaries(),
    getAllBrands(false),
    getSiteSettings()
  ]);

  const featuredOrBestsellers = products
    .filter((p) => p.bestseller || p.featured)
    .slice(0, 4);
  const bestsellers =
    featuredOrBestsellers.length >= 4 ? featuredOrBestsellers : products.slice(0, 4);

  return <HomeClient bestsellers={bestsellers} brands={brands} settings={settings} />;
}
