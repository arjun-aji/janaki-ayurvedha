import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Leaf, Sparkles } from 'lucide-react';
import { AyurvedaFaqClient } from '@/components/AyurvedaFaqClient';
import { getSiteSettings } from '@/lib/cmsStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'The Ayurveda Way — Educational Guide',
  description:
    'Explore the foundations of Ayurveda, traditional Kerala Tailam and Rasayana practices, natural botanical ingredients, and frequently asked questions.'
};

export default async function AyurvedaPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <section className="relative bg-forest text-white py-12 sm:py-16 overflow-hidden">
        <img
          src="https://pub-a948265a0c83439785a702f698d4b25b.r2.dev/site/ayurveda-way.jpg"
          alt="Fresh Ayurvedic herbs and roots in a traditional wooden bowl"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-7">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-limeaccent mb-2">
            THE AYURVEDA WAY
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold max-w-2xl leading-tight">
            Understanding Traditional Ayurvedic Wellness
          </h1>
          <p className="text-sm sm:text-base text-sage/90 mt-4 max-w-2xl leading-relaxed">
            An educational introduction to the classical principles, botanical preparations, and
            mindful daily practices that inspire Janaki Ayurvedha Store.
          </p>
        </div>
      </section>

      <section className="py-12 bg-cream">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-ink/10 p-6 sm:p-7">
            <div className="inline-flex items-center gap-2 text-botanical text-xs font-semibold uppercase tracking-wider mb-2">
              <Leaf className="w-4 h-4" />
              <span>Introduction to Ayurveda</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-ink mb-3">
              The Science of Everyday Balance
            </h2>
            <p className="text-sm text-ink/75 leading-relaxed mb-3">
              Rooted in ancient Indian texts, Ayurveda — literally “the knowledge of life” — views
              well-being as harmony between mind, body, seasonal rhythms, and wholesome daily habits.
            </p>
            <p className="text-sm text-ink/75 leading-relaxed">
              Rather than a one-size-fits-all approach, classical Ayurveda recognizes individual
              constitutions (Prakriti) shaped by the three Doshas: Vata, Pitta, and Kapha.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-ink/10 p-6 sm:p-7">
            <div className="inline-flex items-center gap-2 text-botanical text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4" />
              <span>Traditional Ayurvedic Practices</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-ink mb-3">
              Dinacharya & Classical Formats
            </h2>
            <p className="text-sm text-ink/75 leading-relaxed mb-3">
              Traditional Kerala routines emphasize simple daily observances (Dinacharya), such as
              self-massage with warm herbal oils (Abhyanga), mindful mealtimes, and seasonal
              adjustments.
            </p>
            <p className="text-sm text-ink/75 leading-relaxed">
              Classical dispensaries prepare botanicals in distinct formats — Tailam (infused oils),
              Churna (stone-ground powders), Kashayam (decoctions), and Lehyam (herbal jams) — each
              suited to traditional use.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white border-y border-ink/10">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mb-2">
            Signature Botanical Ingredients
          </h2>
          <p className="text-sm text-ink/65 mb-6 max-w-2xl">
            Common traditional plants featured across classical Kerala and pan-Indian formulations.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                name: 'Amalaki (Indian Gooseberry)',
                note: 'Prized in classical Rasayana preparations such as Chyawanprash.'
              },
              {
                name: 'Kumkuma (Saffron)',
                note: 'Aromatic stigma infused into traditional facial oils like Kumkumadi Tailam.'
              },
              {
                name: 'Brahmi (Bacopa monnieri)',
                note: 'A classic Medhya herb long appreciated in traditional wellness routines.'
              },
              {
                name: 'Bhringraj & Neeli',
                note: 'Botanical leaves steeped in coconut or sesame oil for traditional hair care.'
              }
            ].map((ing) => (
              <div
                key={ing.name}
                className="rounded-2xl bg-sage/70 border border-botanical/15 p-5"
              >
                <h3 className="font-serif text-lg font-bold text-ink mb-1.5">{ing.name}</h3>
                <p className="text-sm text-ink/75 leading-relaxed">{ing.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-14 bg-cream">
        <div className="max-w-[920px] mx-auto px-4 sm:px-7">
          <div className="text-center mb-8">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-ink/65 mt-1">
              General educational guidance — always consult a qualified Ayurvedic practitioner for
              personal health advice.
            </p>
          </div>

          <AyurvedaFaqClient faqs={settings.faqs} />

          <div className="mt-10 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold transition-colors"
            >
              <span>Browse Authentic Formulations</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
