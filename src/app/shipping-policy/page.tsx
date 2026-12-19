import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PolicyPageView } from '@/components/PolicyPageView';
import { getPolicyByType, getSiteSettings } from '@/lib/cmsStore';
import { buildCanonicalUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shipping Policy',
  description:
    'Read the Shipping Policy for Janaki Ayurvedha Store covering order processing, delivery estimates, tracking, and charges.',
  alternates: { canonical: buildCanonicalUrl('/shipping-policy') }
};

export default async function ShippingPolicyPage() {
  const [policy, settings] = await Promise.all([
    getPolicyByType('shipping'),
    getSiteSettings()
  ]);
  if (!policy) notFound();
  return <PolicyPageView policy={policy} settings={settings} />;
}
