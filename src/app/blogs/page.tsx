import type { Metadata } from 'next';
import { BlogsClient } from '@/components/BlogsClient';
import { getAllBlogs, getAllProductSummaries } from '@/lib/cmsStore';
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
  const [blogs, products] = await Promise.all([getAllBlogs(false), getAllProductSummaries()]);
  const slimBlogs = blogs.map((b) => ({ ...b, content: '' }));

  const linkedIds = new Set<string>();
  slimBlogs.forEach((b) => b.relatedProductIds.forEach((id) => linkedIds.add(id)));
  products.forEach((p) => {
    if (p.enableEducationalArticle && p.associatedBlogId) linkedIds.add(p.id);
  });
  const matched = products.filter((p) => linkedIds.has(p.id));
  const featuredProducts = (matched.length > 0 ? matched : products).slice(0, 4);

  return <BlogsClient blogs={slimBlogs} products={featuredProducts} />;
}
