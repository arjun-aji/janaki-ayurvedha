import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Leaf, MapPin } from 'lucide-react';
import { getAllBrands, getSiteSettings } from '@/lib/cmsStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Janaki Ayurvedha Store | Oushadhi — Since 1992, Varkala',
  description:
    'Rooted in the legacy of Janaki Ayurvedic Store since 1992, founded by Sri. Pushparajan in Varkala, Thiruvananthapuram, Kerala. Discover our partner Ayurvedic brands.'
};

export default async function AboutPage() {
  const [brands, settings] = await Promise.all([getAllBrands(false), getSiteSettings()]);

  return (
    <>
      <section className="bg-forest text-white py-12 sm:py-16">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-limeaccent mb-2">
            SINCE 1992 • FOUNDED BY SRI. PUSHPARAJAN
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold max-w-3xl leading-tight">
            Rooted in the Legacy of {settings.name}
          </h1>
          <p className="text-sm sm:text-base text-sage/85 mt-4 max-w-2xl leading-relaxed">
            {settings.legacy}. Located at {settings.location}, we bring classical Kerala Oushadhi
            houses and trusted Indian Ayurvedic brands together under one roof.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-14 bg-cream">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
              Three Decades of Authentic Ayurvedic Stewardship
            </h2>
            <p className="text-sm sm:text-[15px] text-ink/80 leading-relaxed">
              Founded by Sri. Pushparajan in 1992, {settings.name} ({settings.subtitle}) has
              served Varkala families, Ayurvedic practitioners, and visitors with classical
              Arishtams, Asavams, Kashayams, Churnas, Thailams, and wellness essentials.
            </p>
            <p className="text-sm sm:text-[15px] text-ink/80 leading-relaxed">
              We are an Authorized Dealer of Shree Dhootapapeshwar Ltd. since 2003 and partner
              directly with leading Kerala manufacturers including Oushadhi (Kerala Govt.
              Undertaking), Vaidyaratnam Oushadhasala, Sreedhareeyam, Nagarjuna, Santhigiri, and
              SNA Oushadhasala.
            </p>

            <ul className="space-y-2.5 pt-2 text-sm text-ink/85">
              {[
                'Legacy dispensary established in 1992 in Varkala, Thiruvananthapuram',
                `${brands.length} curated Ayurvedic brands spanning Kerala Ashtavaidya & pan-Indian houses`,
                'Responsible product information without exaggerated or unsupported medical claims'
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-botanical shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden bg-white border border-ink/10 p-3">
              <img
                src={settings.storeImage}
                alt={`${settings.name} in ${settings.shortLocation}`}
                className="w-full aspect-[4/3] object-cover rounded-xl"
              />
              <div className="pt-3 px-2 pb-1 flex flex-wrap items-center justify-between gap-2 text-xs text-ink/65">
                <span className="font-semibold text-ink">{settings.name} (Est. 1992)</span>
                <span>{settings.shortLocation}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white border-t border-ink/10">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7">
          <div className="flex items-center gap-2 mb-2 text-botanical">
            <Leaf className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              {brands.length} Curated Partner Houses
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mb-6">
            Ayurvedic Brands Available at Our Store
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/shop?brand=${brand.id}`}
                className="group rounded-2xl bg-sage/65 hover:bg-sage border border-botanical/15 hover:border-botanical/40 p-5 transition-all flex flex-col justify-between"
              >
                <div>
                  {brand.logoUrl && (
                    <div className="h-10 w-fit rounded-lg bg-white/90 px-2.5 py-1 flex items-center justify-center mb-3 border border-botanical/10">
                      <img
                        src={brand.logoUrl}
                        alt={brand.name}
                        loading="lazy"
                        className="max-h-7 w-auto max-w-[110px] object-contain"
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h3 className="font-serif text-lg font-bold text-ink group-hover:text-forest">
                      {brand.name}
                    </h3>
                    {brand.established && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-botanical shrink-0">
                        {brand.established}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-botanical mb-2">{brand.origin}</p>
                  <p className="text-xs text-ink/75 leading-relaxed">{brand.description}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-forest">
                  Browse products <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-8 p-6 rounded-2xl bg-forest text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-limeaccent shrink-0" />
              <div>
                <p className="font-serif text-lg font-bold">{settings.name}</p>
                <p className="text-xs text-sage/85">
                  {settings.location} • {settings.phoneDisplay}
                </p>
              </div>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-limeaccent text-forest text-sm font-semibold hover:bg-[#d2f070] transition-colors"
            >
              <span>Explore Catalogue</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
