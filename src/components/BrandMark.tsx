import React from 'react';

interface BrandMarkProps {
  inverted?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ inverted = false }) => {
  if (inverted) {
    return (
      <div className="inline-flex items-center gap-3 select-none">
        <span className="inline-flex items-center bg-white rounded-xl px-3.5 py-2 shrink-0">
          <img
            src="/India%20Ayurveda%20Store%20Logo.png"
            alt="India Ayurveda Store"
            className="h-11 sm:h-12 w-auto object-contain"
          />
        </span>
        <div className="flex flex-col leading-tight">
          <span className="font-serif text-lg font-bold text-white tracking-tight">
            India Ayurveda Store
          </span>
          <span className="text-[11px] font-medium text-limeaccent/95 leading-snug mt-0.5">
            Ancient Ayurveda Wellness | Delivered to Your Doorstep
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center select-none">
      <img
        src="/India%20Ayurveda%20Store%20Logo.png"
        alt="India Ayurveda Store"
        className="h-11 sm:h-12 w-auto object-contain"
      />
    </div>
  );
};
