import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PolicyPageView } from '@/components/PolicyPageView';
import { getPolicyByType, getSiteSettings } from '@/lib/cmsStore';
import { buildCanonicalUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Cancellation Policy',
  description:
    'Read the Order Cancellation Policy for Janaki Ayurvedha Store covering cancellations before and after shipment.',
  alternates: { canonical: buildCanonicalUrl('/cancellation-policy') }
};

export default async function CancellationPolicyPage() {
  const [policy, settings] = await Promise.all([
    getPolicyByType('cancellation'),
    getSiteSettings()
  ]);
  if (!policy) notFound();
  return <PolicyPageView policy={policy} settings={settings} />;
}
