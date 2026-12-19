import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PolicyPageView } from '@/components/PolicyPageView';
import { getPolicyByType, getSiteSettings } from '@/lib/cmsStore';
import { buildCanonicalUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Return & Refund Policy',
  description:
    'Read the Return & Refund Policy for Janaki Ayurvedha Store covering damaged, defective, missing, or incorrect deliveries.',
  alternates: { canonical: buildCanonicalUrl('/return-refund-policy') }
};

export default async function ReturnRefundPolicyPage() {
  const [policy, settings] = await Promise.all([
    getPolicyByType('return-refund'),
    getSiteSettings()
  ]);
  if (!policy) notFound();
  return <PolicyPageView policy={policy} settings={settings} />;
}
