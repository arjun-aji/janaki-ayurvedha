'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star
} from 'lucide-react';
import { BrandCard } from '@/components/BrandCard';
import { ProductCard } from '@/components/ProductCard';
import { SectionHeading } from '@/components/SectionHeading';
import { useStore } from '@/context/StoreContext';
import { Brand, Product, SiteSettings } from '@/types/store';

interface HomeClientProps {
  bestsellers: Product[];
  brands: Brand[];
  settings: SiteSettings;
}

export const HomeClient: React.FC<HomeClientProps> = ({
  bestsellers,
  brands,
  settings
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [brandsPaused, setBrandsPaused] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const brandsScrollRef = useRef<HTMLDivElement | null>(null);
  const { showToast } = useStore();

  const slides =
    Array.isArray(settings.heroSlides) && settings.heroSlides.length > 0
      ? settings.heroSlides
      : [
          {
            eyebrow: 'AUTHENTIC AYURVEDHA',
            title: 'Timeless Healing for Modern Living',
            description:
              'Pure, traditional and effective Ayurvedic formulations for a healthier, balanced life.',
            ctaLabel: 'Shop Now',
            ctaTo: '/shop'
          }
        ];
  const currentSlide = slides[slideIndex] || slides[0];
  const scrollableBrands = brands.length > 1 ? [...brands, ...brands] : brands;

  useEffect(() => {
    if (brands.length <= 1 || brandsPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;
    const step = () => {
      const el = brandsScrollRef.current;
      if (el) {
        const half = el.scrollWidth / 2;
        if (half > 0) {
          el.scrollLeft += 0.65;
          if (el.scrollLeft >= half) {
            el.scrollLeft -= half;
          }
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [brands.length, brandsPaused]);

  const scrollBrandsBy = (delta: number) => {
    const el = brandsScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      showToast('Please enter a valid email address', 'warning');
      return;
    }
    showToast('Thank you for subscribing to Janaki Ayurvedha Store updates!');
    setNewsletterEmail('');
  };

  return (
    <>
      {/* 1. Hero Section */}
      <section
        className="relative overflow-hidden bg-forest text-white"
        aria-label="Featured Ayurvedic Storefront"
      >
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={
              settings.heroBannerImage ||
              'https://pub-a948265a0c83439785a702f698d4b25b.r2.dev/site/hero-banner.jpg'
            }
            alt="Traditional Ayurvedic brass mortar and pestle, wooden bowl of herbal choornam powder, and fresh botanical leaves"
            className="w-full h-full object-cover object-[76%_center] md:object-right"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(18,63,32,0.82) 0%, rgba(18,63,32,0.52) 42%, rgba(18,63,32,0.08) 68%, rgba(18,63,32,0) 100%)'
            }}
          />
        </div>

        <svg
          className="hidden md:block absolute -top-6 -left-6 w-40 h-40 text-limeaccent/15 pointer-events-none"
          viewBox="0 0 120 120"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M10 10C45 15 70 40 78 78C40 72 15 48 10 10Z" />
        </svg>

        <div className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-7 py-10 sm:py-14 lg:py-16 min-h-[370px] sm:min-h-[430px] lg:min-h-[465px] flex items-center">
          <div className="max-w-[500px]">
            <p className="text-[11px] sm:text-[12px] font-semibold tracking-[0.16em] uppercase text-sage/85 mb-2.5">
              {currentSlide.eyebrow}
            </p>
            <h1 className="font-serif text-[32px] sm:text-[44px] lg:text-[50px] font-semibold leading-[1.12] tracking-tight text-white mb-3.5">
              {currentSlide.title}
            </h1>
            <p className="text-[14px] sm:text-[15.5px] leading-relaxed text-sage/90 max-w-[420px] mb-6">
              {currentSlide.description}
            </p>

            <Link
              href={currentSlide.ctaTo}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-limeaccent hover:bg-[#d2f070] text-forest font-semibold text-sm transition-colors"
            >
              <span>{currentSlide.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="mt-8 hidden sm:flex flex-wrap items-center gap-5 lg:gap-7">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full border border-white/35 bg-white/5 inline-flex items-center justify-center text-limeaccent">
                  <Leaf className="w-4 h-4" />
                </span>
                <span className="text-[11.5px] leading-tight text-sage/95 font-medium">
                  100% Natural
                  <br />
                  Ingredients
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full border border-white/35 bg-white/5 inline-flex items-center justify-center text-limeaccent">
                  <FlaskConical className="w-4 h-4" />
                </span>
                <span className="text-[11.5px] leading-tight text-sage/95 font-medium">
                  No Harmful
                  <br />
                  Chemicals
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full border border-white/35 bg-white/5 inline-flex items-center justify-center text-limeaccent">
                  <Sparkles className="w-4 h-4" />
                </span>
                <span className="text-[11.5px] leading-tight text-sage/95 font-medium">
                  Traditional
                  <br />
                  Formulations
                </span>
              </div>
            </div>
          </div>
        </div>

        <div
          className="relative z-10 pb-4 flex items-center justify-center gap-2"
          role="tablist"
          aria-label="Hero showcase slides"
        >
          {slides.map((slide, idx) => (
            <button
              key={slide.eyebrow}
              type="button"
              role="tab"
              aria-selected={slideIndex === idx}
              aria-label={`Hero slide ${idx + 1}`}
              onClick={() => setSlideIndex(idx)}
              className={`w-2 h-2 rounded-full transition-all ${
                slideIndex === idx ? 'bg-limeaccent scale-125' : 'bg-white/60 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Shop by Brand */}
      <section className="py-8 sm:py-10 bg-cream overflow-x-clip" id="brands">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7 min-w-0">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <Leaf className="w-5 h-5 text-botanical shrink-0" strokeWidth={1.75} />
              <h2 className="font-serif text-[22px] sm:text-[26px] font-bold text-ink tracking-tight whitespace-nowrap">
                Shop by Brand
              </h2>
              <span className="hidden sm:block h-px bg-ink/15 flex-1 ml-2 max-w-[320px]" />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden sm:flex items-center gap-1.5 mr-1">
                <button
                  type="button"
                  onClick={() => scrollBrandsBy(-340)}
                  aria-label="Scroll brands left"
                  className="w-8 h-8 rounded-full border border-ink/15 bg-white hover:bg-sage text-ink inline-flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollBrandsBy(340)}
                  aria-label="Scroll brands right"
                  className="w-8 h-8 rounded-full border border-ink/15 bg-white hover:bg-sage text-ink inline-flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-xs sm:text-[13.5px] font-medium text-ink/80 hover:text-forest transition-colors whitespace-nowrap"
              >
                <span>View All {brands.length} Brands</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div
            ref={brandsScrollRef}
            onMouseEnter={() => setBrandsPaused(true)}
            onMouseLeave={() => setBrandsPaused(false)}
            onTouchStart={() => setBrandsPaused(true)}
            onTouchEnd={() => setBrandsPaused(false)}
            onFocus={() => setBrandsPaused(true)}
            onBlur={() => setBrandsPaused(false)}
            className="flex overflow-x-auto overscroll-x-contain no-scrollbar gap-3 pb-1 w-full min-w-0"
            aria-label="Partner Ayurvedic brands carousel"
          >
            {scrollableBrands.map((brand, idx) => (
              <div
                key={`${brand.id}-${idx}`}
                aria-hidden={idx >= brands.length}
                className="min-w-[148px] sm:min-w-[164px] shrink-0"
              >
                <BrandCard brand={brand} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Bestsellers + The Ayurveda Way */}
      <section className="pb-12 pt-2 bg-cream overflow-x-clip" id="bestsellers">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7 min-w-0">
          <SectionHeading
            title="Bestsellers"
            actionLabel="View All Products"
            actionTo="/shop"
          />

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-5 items-stretch min-w-0">
            <div className="lg:col-span-4 min-w-0 flex overflow-x-auto overscroll-x-contain no-scrollbar snap-x snap-mandatory gap-3.5 sm:grid sm:grid-cols-2 md:grid-cols-4 sm:overflow-visible">
              {bestsellers.map((product) => (
                <ProductCard key={product.id} product={product} compactMobile />
              ))}
            </div>

            <aside className="relative rounded-2xl overflow-hidden bg-forest text-white min-h-[190px] lg:min-h-full flex flex-col justify-between">
              <img
                src="https://pub-a948265a0c83439785a702f698d4b25b.r2.dev/site/ayurveda-way.jpg"
                alt="Traditional wooden bowl filled with fresh Ayurvedic herbs and roots"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover object-[75%_85%]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(18,63,32,0.85) 0%, rgba(18,63,32,0.52) 55%, rgba(18,63,32,0.72) 100%)'
                }}
              />
              <div className="relative z-10 p-6 flex flex-col items-start h-full justify-between">
                <div>
                  <h3 className="font-serif text-[26px] leading-[1.14] font-semibold text-white mb-2.5">
                    The Ayurveda Way
                  </h3>
                  <p className="text-[13px] text-sage/90 leading-relaxed max-w-[180px]">
                    Explore the wisdom of natural healing &amp; educational articles.
                  </p>
                </div>

                <Link
                  href="/blogs"
                  className="mt-5 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-limeaccent hover:bg-[#d2f070] text-forest text-xs font-semibold transition-colors"
                >
                  <span>Learn More</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 4. Why Choose Us */}
      <section className="py-12 bg-white border-y border-ink/10">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7">
          <SectionHeading title="Why Choose Janaki Ayurvedha Store" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {settings.whyChooseUs.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-sage/70 border border-botanical/15 p-5 flex flex-col gap-2.5"
              >
                <div className="w-9 h-9 rounded-full bg-forest text-limeaccent inline-flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="font-serif text-lg font-bold text-ink">{item.title}</h3>
                <p className="text-sm text-ink/75 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. About Store + Location & Contact */}
      <section className="py-12 sm:py-14 bg-cream">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-ink/10 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-botanical mb-2">
                ABOUT OUR OUSHADHI
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mb-3">
                Rooted in Varkala’s Living Ayurvedic Tradition
              </h2>
              <p className="text-sm sm:text-[15px] text-ink/75 leading-relaxed mb-4">
                {settings.name} ({settings.subtitle}) serves families, practitioners, and wellness
                seekers in {settings.shortLocation} with trusted formulations across {brands.length}{' '}
                leading Ayurvedic houses. {settings.legacy}.
              </p>
              <ul className="space-y-2 text-sm text-ink/80 mb-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-botanical shrink-0" />
                  <span>{brands.length} respected Ayurvedic brands in one curated dispensary</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-botanical shrink-0" />
                  <span>Detailed formulation guides, ingredients, and safety precautions</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-forest hover:bg-botanical text-white text-sm font-medium transition-colors"
              >
                <span>Read Our Story</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/blogs"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-forest/30 text-forest text-sm font-medium hover:bg-sage transition-colors"
              >
                <span>Ayurveda Knowledge Blog</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-forest text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-limeaccent mb-2">
                VISIT OR ENQUIRE
              </p>
              <h2 className="font-serif text-2xl font-bold text-white mb-4">
                {settings.name}
              </h2>
              <div className="space-y-3.5 text-sm text-sage/90">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-limeaccent shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Store Location</p>
                    <p>{settings.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-limeaccent shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Phone / Enquiry</p>
                    <a href={`tel:+${settings.phoneRaw}`} className="hover:text-limeaccent">
                      {settings.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={settings.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-limeaccent text-forest text-xs sm:text-sm font-semibold hover:bg-[#d2f070] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Enquiry</span>
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/30 text-white text-xs sm:text-sm font-medium hover:bg-white/10 transition-colors"
              >
                <span>Store Details</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Sample Testimonials */}
      <section className="py-12 bg-white border-t border-ink/10">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <h2 className="font-serif text-2xl sm:text-[26px] font-bold text-ink">
              Community Words
            </h2>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-sage text-botanical text-xs font-medium w-fit">
              Sample Testimonials (Placeholder until real customer reviews are supplied)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {settings.testimonials.map((review) => (
              <blockquote
                key={review.id}
                className="rounded-2xl bg-cream border border-ink/10 p-5 flex flex-col justify-between"
              >
                <div>
                  <div
                    className="flex items-center gap-1 text-botanical mb-3"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-ink/80 leading-relaxed mb-4">“{review.quote}”</p>
                </div>
                <footer className="text-xs text-ink/60">
                  <strong className="text-ink font-semibold">{review.author}</strong> —{' '}
                  {review.location}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Newsletter Subscription UI */}
      <section className="py-10 bg-sage border-t border-botanical/15">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink">
              Seasonal Wellness Notes &amp; Restock Alerts
            </h2>
            <p className="text-sm text-ink/70 mt-1">
              Receive updates from Janaki Ayurvedha Store on seasonal formulations and educational
              guides.
            </p>
          </div>

          <form
            onSubmit={handleNewsletterSubmit}
            className="w-full md:w-auto flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address for newsletter"
              className="sm:w-72 px-4 py-2.5 rounded-full border border-ink/15 bg-white text-sm focus:outline-none focus:border-forest"
            />
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold transition-colors shrink-0"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </>
  );
};
