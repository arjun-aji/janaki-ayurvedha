import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetailClient } from '@/components/ProductDetailClient';
import {
  getAllProductSummaries,
  getBlogById,
  getProductBySlug
} from '@/lib/cmsStore';
import {
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildProductJsonLd,
  SITE_URL
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug, false);
  if (!product) {
    return { title: 'Product Not Found' };
  }

  const title = product.seo?.metaTitle || `${product.name} (${product.brandName})`;
  const description =
    product.seo?.metaDescription ||
    `${product.name} by ${product.brandName} — ${product.shortDescription}. Available at Janaki Ayurvedha Store, Varkala, Kerala.`;
  const canonical = buildCanonicalUrl(`/product/${product.slug}`, product.seo?.canonicalUrl);
  const ogImage = product.image.startsWith('http') ? product.image : `${SITE_URL}${product.image}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      images: [{ url: ogImage, alt: `${product.name} — ${product.brandName}` }]
    }
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug, false);

  if (!product) {
    notFound();
  }

  const allProducts = await getAllProductSummaries();
  const sameBrandOrCat = allProducts.filter(
    (p) => p.id !== product.id && (p.brandId === product.brandId || p.category === product.category)
  );
  const related =
    sameBrandOrCat.length >= 4
      ? sameBrandOrCat.slice(0, 4)
      : [
          ...sameBrandOrCat,
          ...allProducts.filter((p) => p.id !== product.id && !sameBrandOrCat.some((r) => r.id === p.id))
        ].slice(0, 4);

  let associatedBlog = null;
  if (product.enableEducationalArticle && product.associatedBlogId) {
    const blog = await getBlogById(product.associatedBlogId);
    if (blog && blog.status === 'published') {
      associatedBlog = blog;
    }
  }

  const productJsonLd = buildProductJsonLd(product);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: product.brandName, path: `/shop?brand=${product.brandId}` },
    { name: product.name, path: `/product/${product.slug}` }
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductDetailClient
        product={product}
        related={related}
        associatedBlog={associatedBlog}
      />
    </>
  );
}
