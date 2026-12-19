import type { Metadata } from 'next';
import { Clock, FileText, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getSiteSettings } from '@/lib/cmsStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact & Store Details — Varkala, Kerala',
  description:
    'Visit Janaki Ayurvedha Store at VMC XVIII 29 (2), Near Varkala Radhakrishnan Square, Varkala, Kerala or call +91 81291 56167.'
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <section className="bg-forest text-white py-12">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-limeaccent mb-2">
            STORE &amp; ENQUIRIES
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">
            Contact {settings.name}
          </h1>
          <p className="text-sm text-sage/85 mt-2 max-w-xl">
            {settings.legacy}. Reach our Varkala dispensary by phone, email, or WhatsApp for product
            availability and store visits.
          </p>
        </div>
      </section>

      <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-ink/10 p-6 sm:p-7 space-y-6">
            <div>
              <h2 className="font-serif text-2xl font-bold text-ink">{settings.name}</h2>
              <p className="text-xs font-semibold uppercase tracking-widest text-botanical mt-0.5">
                | {settings.subtitle} | Est. 1992
              </p>
            </div>

            <div className="space-y-4 text-sm text-ink/80">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-forest shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-ink">Store Address</p>
                  <p>{settings.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-forest shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-ink">Phone</p>
                  <a
                    href={`tel:+${settings.phoneRaw}`}
                    className="text-forest font-medium hover:underline"
                  >
                    {settings.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-forest shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-ink">Email</p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-forest font-medium hover:underline"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-forest shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-ink">Business Timings</p>
                  <ul className="mt-1 space-y-1 text-xs text-ink/70">
                    {settings.timingsPlaceholder.map((t) => (
                      <li key={t.day}>
                        <strong className="text-ink/85">{t.day}:</strong> {t.hours}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <a
              href={settings.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-limeaccent" />
              <span>Chat on WhatsApp ({settings.phoneDisplay})</span>
            </a>
          </div>

          <div className="lg:col-span-7 bg-sage/75 rounded-2xl border border-botanical/20 p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div className="rounded-xl overflow-hidden border border-ink/10 bg-white">
              <img
                src={settings.storeImage}
                alt={`${settings.name} near Varkala Radhakrishnan Square`}
                className="w-full h-60 object-cover"
              />
            </div>
            <div className="text-center space-y-2 py-2">
              <h2 className="font-serif text-xl font-bold text-ink">
                Near Varkala Radhakrishnan Square, Varkala
              </h2>
              <p className="text-sm text-ink/70 max-w-lg mx-auto">{settings.location}</p>
              <span className="inline-block px-4 py-1.5 rounded-full bg-white border border-ink/10 text-xs font-medium text-ink/75">
                Interactive Google Maps embed placeholder — ready for live pin coordinates
              </span>
            </div>
          </div>
        </div>

        <section
          id="policies"
          className="bg-white rounded-2xl border border-ink/10 p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center gap-2 text-forest">
            <FileText className="w-5 h-5" />
            <h2 className="font-serif text-xl font-bold text-ink">
              Shop Licence &amp; Dealership Details
            </h2>
          </div>
          <p className="text-xs text-ink/65">
            Official licence numbers and registration certificates will be displayed here strictly
            as supplied by the client. No placeholder licence numbers are fabricated.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            {settings.licencePlaceholders.map((item) => (
              <div
                key={item.label}
                className="p-4 rounded-xl bg-cream border border-ink/10 text-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-ink/55 mb-1">
                  {item.label}
                </p>
                <p className="font-medium text-ink/85">{item.value}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
