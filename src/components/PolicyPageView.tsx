import React from 'react';
import Link from 'next/link';
import { Info, MessageCircle, Phone } from 'lucide-react';
import { STORE_INFO } from '@/data/content';
import { PolicyDocument } from '@/types/store';

export const PolicyPageView: React.FC<{ policy: PolicyDocument }> = ({ policy }) => {
  return (
    <>
      <section className="bg-forest text-white py-11">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-7">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-limeaccent mb-2">
            STORE POLICIES
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">{policy.title}</h1>
          <p className="text-sm text-sage/85 mt-2 max-w-xl">{policy.subtitle}</p>
          <p className="text-xs text-sage/65 mt-3">Last updated: {policy.updatedAt}</p>
        </div>
      </section>

      <div className="max-w-[1000px] mx-auto px-4 sm:px-7 py-10 space-y-6">
        {policy.clientReviewNote && (
          <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-sage border border-botanical/20 text-xs sm:text-sm text-ink/80">
            <Info className="w-4 h-4 text-forest shrink-0 mt-0.5" />
            <span>
              <strong>Client Review Notice:</strong> {policy.clientReviewNote}
            </span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-ink/10 divide-y divide-ink/10">
          {policy.sections.map((section) => (
            <section key={section.heading} className="p-6 sm:p-7">
              <h2 className="font-serif text-xl font-bold text-ink mb-2">{section.heading}</h2>
              <p className="text-sm sm:text-[15px] text-ink/80 leading-relaxed whitespace-pre-line">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        {/* Cross-links & Store Support */}
        <div className="bg-white rounded-2xl border border-ink/10 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-serif text-lg font-bold text-ink">
              Need assistance with an order?
            </h2>
            <p className="text-xs text-ink/65">
              Reach {STORE_INFO.name}, {STORE_INFO.location} at{' '}
              <a href={`tel:+${STORE_INFO.phoneRaw}`} className="text-forest font-semibold">
                {STORE_INFO.phoneDisplay}
              </a>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={STORE_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-forest text-white text-xs font-semibold hover:bg-botanical"
            >
              <MessageCircle className="w-3.5 h-3.5 text-limeaccent" />
              WhatsApp Support
            </a>
            <a
              href={`tel:+${STORE_INFO.phoneRaw}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-forest/25 text-forest text-xs font-semibold hover:bg-sage"
            >
              <Phone className="w-3.5 h-3.5" />
              Call Store
            </a>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs font-medium text-forest pt-1">
          <Link href="/return-refund-policy" className="hover:underline">
            Return &amp; Refund Policy
          </Link>
          <Link href="/cancellation-policy" className="hover:underline">
            Cancellation Policy
          </Link>
          <Link href="/shipping-policy" className="hover:underline">
            Shipping Policy
          </Link>
        </div>
      </div>
    </>
  );
};
