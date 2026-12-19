import React from 'react';
import { MessageCircle } from 'lucide-react';
import { STORE_INFO } from '../data/content';

export const WhatsAppFloat: React.FC = () => {
  return (
    <a
      href={STORE_INFO.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-forest text-white border border-limeaccent/40 hover:bg-botanical transition-colors text-xs sm:text-sm font-semibold"
    >
      <MessageCircle className="w-4 h-4 text-limeaccent" />
      <span className="hidden sm:inline">WhatsApp Enquiry</span>
    </a>
  );
};
