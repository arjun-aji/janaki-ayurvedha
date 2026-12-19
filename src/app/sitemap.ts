import type { MetadataRoute } from 'next';
import { getAllBlogs, getAllProducts } from '@/lib/cmsStore';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [publishedProducts, publishedBlogs] = await Promise.all([
    getAllProducts(false),
    getAllBlogs(false)
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/shop',
    '/blogs',
    '/about',
    '/ayurveda',
    '/contact',
    '/return-refund-policy',
    '/cancellation-policy',
    '/shipping-policy'
  ].map((route) => ({
    url: `${SITE_URL}${route || '/'}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/shop' || route === '/blogs' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : 0.8
  }));

  const productRoutes: MetadataRoute.Sitemap = publishedProducts
    .filter((p) => p.status === 'active')
    .map((p) => ({
      url: `${SITE_URL}/product/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.85
    }));

  const blogRoutes: MetadataRoute.Sitemap = publishedBlogs
    .filter((b) => b.status === 'published')
    .map((b) => ({
      url: `${SITE_URL}/blogs/${b.slug}`,
      lastModified: b.updatedAt ? new Date(b.updatedAt) : new Date(b.publishedDate),
      changeFrequency: 'monthly',
      priority: 0.75
    }));

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}
