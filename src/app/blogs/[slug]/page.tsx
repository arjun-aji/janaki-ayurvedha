import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertCircle, ArrowRight, Calendar, ChevronRight, User } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { getAllBlogs, getAllProductSummaries, getBlogBySlug } from '@/lib/cmsStore';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  sanitizeRichHtml,
  SITE_URL
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

interface BlogDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BlogDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getBlogBySlug(slug, false);
  if (!article) {
    return { title: 'Article Not Found' };
  }

  const title = article.metaTitle || article.title;
  const description = article.metaDescription || article.shortIntro;
  const canonical = buildCanonicalUrl(`/blogs/${article.slug}`, article.canonicalUrl);
  const ogImage = article.featuredImage.startsWith('http')
    ? article.featuredImage
    : `${SITE_URL}${article.featuredImage}`;

  return {
    title,
    description,
    keywords: article.keywords,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'article',
      publishedTime: article.publishedDate,
      authors: [article.authorName],
      images: [{ url: ogImage, alt: article.title }]
    }
  };
}

export default async function BlogDetailPage({ params }: BlogDetailProps) {
  const { slug } = await params;
  const article = await getBlogBySlug(slug, false);

  if (!article) {
    notFound();
  }

  const [allBlogs, allProducts] = await Promise.all([
    getAllBlogs(false),
    getAllProductSummaries()
  ]);

  const relatedProducts = allProducts.filter(
    (p) =>
      article.relatedProductIds.includes(p.id) ||
      (p.enableEducationalArticle && p.associatedBlogId === article.id)
  );

  const relatedArticles = allBlogs
    .filter((b) => b.id !== article.id)
    .slice(0, 3);

  const articleJsonLd = buildArticleJsonLd(article);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Ayurveda Knowledge', path: '/blogs' },
    { name: article.title, path: `/blogs/${article.slug}` }
  ]);

  const safeHtml = sanitizeRichHtml(article.content);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <article className="max-w-[1160px] mx-auto px-4 sm:px-7 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-ink/65"
        >
          <Link href="/" className="hover:text-forest">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/blogs" className="hover:text-forest">
            Ayurveda Knowledge
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-ink font-medium line-clamp-1">{article.title}</span>
        </nav>

        <header className="max-w-3xl mb-8">
          <span className="inline-block px-3 py-1 rounded-full bg-sage text-forest text-xs font-semibold mb-3">
            {article.category}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-ink leading-tight mb-4">
            {article.title}
          </h1>
          <p className="text-base sm:text-lg text-ink/75 leading-relaxed mb-5">
            {article.shortIntro}
          </p>
          <div className="flex flex-wrap items-center gap-5 text-xs text-ink/60">
            <span className="inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-forest" />
              {article.authorName}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-forest" />
              Published {article.publishedDate}
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 items-start">
          {/* Article Body */}
          <div className="lg:col-span-8 space-y-6">
            <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-white border border-ink/10">
              <img
                src={article.featuredImage}
                alt={article.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="bg-white rounded-2xl border border-ink/10 p-6 sm:p-9">
              <div
                className="space-y-4 text-[15.5px] leading-relaxed text-ink/85 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink [&_h2]:pt-4 [&_h2]:pb-1 [&_h3]:font-serif [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-forest [&_h3]:pt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_blockquote]:border-l-4 [&_blockquote]:border-forest [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-ink/75 [&_img]:rounded-xl [&_img]:my-4"
                dangerouslySetInnerHTML={{ __html: safeHtml }}
              />

              {article.keywords.length > 0 && (
                <div className="mt-8 pt-5 border-t border-ink/10 flex flex-wrap gap-2">
                  {article.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-3 py-1 rounded-full bg-cream border border-ink/10 text-xs text-ink/70"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Medical Disclaimer */}
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-sage border border-botanical/20 text-xs sm:text-sm text-ink/80 leading-relaxed">
              <AlertCircle className="w-5 h-5 text-forest shrink-0 mt-0.5" />
              <div>
                <strong className="text-ink">Educational &amp; Medical Disclaimer:</strong> This
                article shares traditional Ayurvedic context for general educational awareness and
                is not a substitute for professional medical advice, diagnosis, or treatment.
                Traditional uses do not replace clinical evaluation; always consult a qualified
                physician before starting any Ayurvedic formulation.
              </div>
            </div>
          </div>

          {/* Sidebar: Linked Products */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl border border-ink/10 p-5 space-y-4">
              <h2 className="font-serif text-xl font-bold text-ink">
                Related Formulations
              </h2>
              {relatedProducts.length === 0 ? (
                <p className="text-xs text-ink/60">
                  Explore our full dispensary catalogue for classical formulations.
                </p>
              ) : (
                <div className="space-y-4">
                  {relatedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
              <Link
                href="/shop"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-forest hover:bg-botanical text-white text-xs font-semibold transition-colors"
              >
                <span>Browse All Products</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section className="mt-14 pt-8 border-t border-ink/10">
            <h2 className="font-serif text-2xl font-bold text-ink mb-5">
              More From Ayurveda Knowledge
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/blogs/${rel.slug}`}
                  className="group bg-white rounded-2xl border border-ink/10 p-5 hover:border-botanical/35 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-botanical uppercase tracking-wider">
                      {rel.category}
                    </span>
                    <h3 className="font-serif text-lg font-bold text-ink mt-1 mb-2 group-hover:text-forest">
                      {rel.title}
                    </h3>
                    <p className="text-xs text-ink/65 line-clamp-2">{rel.shortIntro}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-forest">
                    Read Article <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
