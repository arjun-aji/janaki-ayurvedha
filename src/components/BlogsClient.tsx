'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calendar, Search, User } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { BlogArticle, Product } from '@/types/store';

interface BlogsClientProps {
  blogs: BlogArticle[];
  products: Product[];
}

export const BlogsClient: React.FC<BlogsClientProps> = ({ blogs, products }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    blogs.forEach((b) => {
      if (b.category) set.add(b.category);
    });
    return ['all', ...Array.from(set)];
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((b) => {
      if (selectedCategory !== 'all' && b.category !== selectedCategory) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        return (
          b.title.toLowerCase().includes(q) ||
          b.shortIntro.toLowerCase().includes(q) ||
          b.keywords.some((kw) => kw.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [blogs, selectedCategory, searchTerm]);

  const featuredProducts = useMemo(() => {
    const linkedIds = new Set<string>();
    blogs.forEach((b) => b.relatedProductIds.forEach((id) => linkedIds.add(id)));
    products.forEach((p) => {
      if (p.enableEducationalArticle && p.associatedBlogId) linkedIds.add(p.id);
    });
    const matched = products.filter((p) => linkedIds.has(p.id));
    return (matched.length > 0 ? matched : products).slice(0, 4);
  }, [blogs, products]);

  return (
    <>
      <section className="bg-forest text-white py-11 sm:py-14">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-limeaccent mb-2">
            <BookOpen className="w-4 h-4" />
            <span>AYURVEDA KNOWLEDGE</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold max-w-3xl leading-tight">
            Health, Herbs &amp; Traditional Wellness Articles
          </h1>
          <p className="text-sm sm:text-base text-sage/85 mt-3 max-w-2xl leading-relaxed">
            Educational guides exploring classical Ayurvedic formulations, traditional ingredients,
            and safe usage awareness — curated by Janaki Ayurvedha Store.
          </p>
        </div>
      </section>

      <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-9 sm:py-12 space-y-12">
        {/* Search & Category Filters */}
        <div className="bg-white rounded-2xl border border-ink/10 p-4 flex flex-col md:flex-row gap-4 md:items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? 'bg-forest text-white'
                    : 'bg-sage/70 text-ink/80 hover:bg-sage'
                }`}
              >
                {cat === 'all' ? 'All Topics' : cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search articles or herbs..."
              aria-label="Search knowledge articles"
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-cream/70 border border-ink/10 text-sm focus:outline-none focus:border-forest"
            />
          </div>
        </div>

        {/* Articles Grid */}
        {filteredBlogs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-ink/10 p-10 text-center">
            <p className="font-serif text-xl font-bold text-ink mb-2">No articles matched</p>
            <p className="text-sm text-ink/65 mb-4">
              Try clearing your search or choosing &ldquo;All Topics&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchTerm('');
              }}
              className="px-5 py-2 rounded-full bg-forest text-white text-xs font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBlogs.map((article) => (
              <article
                key={article.id}
                className="group bg-white rounded-2xl border border-ink/10 overflow-hidden flex flex-col justify-between transition-all hover:border-botanical/35 hover:-translate-y-0.5"
              >
                <div>
                  <Link
                    href={`/blogs/${article.slug}`}
                    className="block aspect-[16/10] bg-cream overflow-hidden"
                  >
                    <img
                      src={article.featuredImage}
                      alt={article.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </Link>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-sage text-forest text-[11px] font-semibold">
                        {article.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-ink/55">
                        <Calendar className="w-3 h-3" />
                        {article.publishedDate}
                      </span>
                    </div>
                    <Link href={`/blogs/${article.slug}`}>
                      <h2 className="font-serif text-xl font-bold text-ink leading-snug group-hover:text-forest transition-colors mb-2">
                        {article.title}
                      </h2>
                    </Link>
                    <p className="text-sm text-ink/70 leading-relaxed line-clamp-3">
                      {article.shortIntro}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-ink/5">
                  <span className="inline-flex items-center gap-1 text-xs text-ink/55 truncate">
                    <User className="w-3.5 h-3.5" />
                    {article.authorName}
                  </span>
                  <Link
                    href={`/blogs/${article.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline shrink-0"
                  >
                    <span>Read More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Related Formulations */}
        {featuredProducts.length > 0 && (
          <section className="pt-4 border-t border-ink/10">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-ink">
                  Featured Products Mentioned in Articles
                </h2>
                <p className="text-sm text-ink/65">
                  Explore formulations discussed across our Ayurveda Knowledge guides.
                </p>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline"
              >
                <span>View Shop</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
};
