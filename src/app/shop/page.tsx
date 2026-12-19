import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { ShopClient } from '@/components/ShopClient';

export const metadata: Metadata = {
  title: 'Shop Ayurvedic Formulations',
  description:
    'Browse authentic Ayurvedic products from Kottakkal Ayurveda, Arya Vaidya Sala, Vaidyaratnam, Dabur, Himalaya, Baidyanath, and Patanjali.'
};

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-16 text-center text-sm text-ink/60">
          Loading formulations...
        </div>
      }
    >
      <ShopClient />
    </Suspense>
  );
}
