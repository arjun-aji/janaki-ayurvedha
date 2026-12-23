import React from 'react';
import Link from 'next/link';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { Brand, SiteSettings } from '@/types/store';
import { BrandMark } from './BrandMark';

interface FooterProps {
  brands: Brand[];
  settings: SiteSettings;
}

export const Footer: React.FC<FooterProps> = ({ brands, settings }) => {
  return (
    <footer className="bg-forest text-sage border-t border-botanical/40">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link href="/" className="inline-block mb-3">
              <BrandMark inverted />
            </Link>
            <p className="text-sm font-semibold text-limeaccent tracking-wide mb-2">
              Ancient Ayurveda Wellness | Delivered to Your Doorstep
            </p>
            <p className="text-xs sm:text-sm text-sage/80 leading-relaxed max-w-xs">
              Physical Store: <strong className="text-white">{settings.name}</strong> ({settings.subtitle}).{' '}
              {settings.legacy} in {settings.shortLocation}.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href={settings.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-limeaccent text-forest text-xs font-semibold hover:bg-limeaccent/90 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Enquiry
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">Explore</h3>
            <ul className="space-y-2.5 text-sm text-sage/80">
              <li>
                <Link href="/" prefetch={false} className="hover:text-limeaccent transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" prefetch={false} className="hover:text-limeaccent transition-colors">
                  Shop All Formulations
                </Link>
              </li>
              <li>
                <Link href="/blogs" prefetch={false} className="hover:text-limeaccent transition-colors">
                  Ayurveda Knowledge
                </Link>
              </li>
              <li>
                <Link href="/about" prefetch={false} className="hover:text-limeaccent transition-colors">
                  About {settings.name}
                </Link>
              </li>
              <li>
                <Link href="/ayurveda" prefetch={false} className="hover:text-limeaccent transition-colors">
                  The Ayurveda Way (Guide)
                </Link>
              </li>
              <li>
                <Link href="/cart" prefetch={false} className="hover:text-limeaccent transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link href="/contact" prefetch={false} className="hover:text-limeaccent transition-colors">
                  Contact &amp; Store Details
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">Trusted Brands</h3>
            <ul className="space-y-2 text-sm text-sage/80">
              {brands.slice(0, 8).map((b) => (
                <li key={b.id}>
                  <Link
                    href={`/shop?brand=${b.id}`}
                    prefetch={false}
                    className="hover:text-limeaccent transition-colors"
                  >
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              Store &amp; Support
            </h3>
            <ul className="space-y-3 text-sm text-sage/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-limeaccent shrink-0 mt-0.5" />
                <span>{settings.location}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-limeaccent shrink-0" />
                <a
                  href={`tel:+${settings.phoneRaw}`}
                  className="hover:text-limeaccent transition-colors"
                >
                  {settings.phoneDisplay}
                </a>
              </li>
            </ul>

            <div className="mt-6 pt-5 border-t border-white/10">
              <p className="text-xs font-semibold uppercase tracking-wider text-sage/60 mb-2">
                Policies &amp; Store Admin
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-sage/75">
                <Link href="/return-refund-policy" prefetch={false} className="hover:text-limeaccent">
                  Return &amp; Refund Policy
                </Link>
                <Link href="/cancellation-policy" prefetch={false} className="hover:text-limeaccent">
                  Cancellation Policy
                </Link>
                <Link href="/shipping-policy" prefetch={false} className="hover:text-limeaccent">
                  Shipping Policy
                </Link>
                <Link href="/admin" prefetch={false} className="hover:text-limeaccent">
                  Admin CMS
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-sage/75 text-center sm:text-left">
          <p>©️ India Ayurveda Store 2026 All Rights Reserved.</p>
          <p className="font-semibold text-sage">Owned By SPMT INDIA EXIM</p>
        </div>
      </div>
    </footer>
  );
};
