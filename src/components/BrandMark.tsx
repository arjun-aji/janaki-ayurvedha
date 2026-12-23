import React from 'react';

interface BrandMarkProps {
  inverted?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ inverted = false }) => {
  if (inverted) {
    return (
      <div className="inline-flex items-center gap-3 select-none">
        <div className="rounded-xl bg-[#F8F7F0] px-3.5 py-2 inline-flex items-center justify-center border border-white/20">
          <img
            src="/india-ayurveda-store-logo.png"
            alt="India Ayurveda Store"
            className="h-11 sm:h-12 w-auto object-contain"
          />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="font-serif text-lg font-bold text-white tracking-tight">
            India Ayurveda Store
          </span>
          <span className="text-[11px] font-medium text-limeaccent/95">
            Physical Store: Janaki Ayurvedha Store
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center select-none">
      <img
        src="/india-ayurveda-store-logo.png"
        alt="India Ayurveda Store"
        className="h-10 sm:h-12 w-auto object-contain"
      />
    </div>
  );
};
