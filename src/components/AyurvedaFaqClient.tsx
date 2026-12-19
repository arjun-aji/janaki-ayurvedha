'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQItem } from '@/types/store';

export const AyurvedaFaqClient: React.FC<{ faqs: FAQItem[] }> = ({ faqs }) => {
  const [openFaqId, setOpenFaqId] = useState<string>(faqs[0]?.id ?? '');

  return (
    <div className="space-y-3">
      {faqs.map((faq) => {
        const isOpen = openFaqId === faq.id;
        return (
          <div key={faq.id} className="bg-white rounded-2xl border border-ink/10 overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
              aria-expanded={isOpen}
              className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-serif font-bold text-ink hover:text-forest"
            >
              <span>{faq.question}</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform ${
                  isOpen ? 'rotate-180 text-forest' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-4 text-sm text-ink/75 leading-relaxed border-t border-ink/5 pt-3">
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
