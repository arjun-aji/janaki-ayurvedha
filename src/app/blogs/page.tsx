import type { Metadata } from 'next';
import { BlogsClient } from '@/components/BlogsClient';
import { getAllBlogs, getAllProducts } from '@/lib/cmsStore';
import { buildCanonicalUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Ayurveda Knowledge — Health & Wellness Articles',
  description:
    'Read educational articles on classical Ayurvedic formulations, traditional herbs, ingredients, and safety precautions from Janaki Ayurvedha Store.',
  alternates: {
    canonical: buildCanonicalUrl('/blogs')
  }
};

export default async function BlogsPage() {
  const [blogs, products] = await Promise.all([getAllBlogs(false), getAllProducts(false)]);
  return <BlogsClient blogs={blogs} products={products} />;
}
