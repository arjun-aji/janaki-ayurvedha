import React from 'react';
import Link from 'next/link';
import { Leaf } from 'lucide-react';
import { Brand } from '@/types/store';

interface BrandCardProps {
  brand: Brand;
}

export const BrandCard: React.FC<BrandCardProps> = ({ brand }) => {
  return (
    <Link
      href={`/shop?brand=${brand.id}`}
      prefetch={false}
      className="group bg-sage/90 hover:bg-sage border border-botanical/10 hover:border-botanical/35 rounded-xl px-3.5 py-3.5 flex flex-col items-center justify-center text-center min-h-[104px] transition-all duration-200 hover:-translate-y-0.5"
      aria-label={`Browse products from ${brand.name}`}
    >
      {brand.logoUrl ? (
        <div className="h-11 w-full rounded-lg bg-white/85 px-2.5 py-1 flex items-center justify-center mb-2 border border-botanical/10">
          <img
            src={brand.logoUrl}
            alt={brand.name}
            loading="lazy"
            className="max-h-8 w-auto max-w-[105px] object-contain"
          />
        </div>
      ) : (
        <div className="inline-flex items-center gap-1 text-botanical/70 mb-1">
          <Leaf className="w-3.5 h-3.5 group-hover:text-forest transition-colors" strokeWidth={1.75} />
          <span className="text-[9px] uppercase tracking-[0.14em] font-medium text-ink/50">
            Brand
          </span>
        </div>
      )}
      <span className="font-serif text-[14px] sm:text-[14.5px] font-bold text-ink group-hover:text-forest leading-tight">
        {brand.name}
      </span>
      {(brand.established || brand.subtitle) && (
        <span className="mt-0.5 text-[10px] tracking-wide text-ink/60">
          {brand.established || brand.subtitle}
        </span>
      )}
    </Link>
  );
};
