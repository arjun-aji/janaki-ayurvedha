import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { ShopClient } from '@/components/ShopClient';
import { getAllBrands, getAllProductSummaries } from '@/lib/cmsStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shop Ayurvedic Formulations',
  description:
    'Browse authentic Ayurvedic products from Vaidyaratnam, Oushadhi, Sreedhareeyam, Nagarjuna, Santhigiri, SNA Oushadhasala, Dhootapapeshwar, Himalaya, and more.'
};

export default async function ShopPage() {
  const [brands, products] = await Promise.all([getAllBrands(), getAllProductSummaries()]);
  return (
    <Suspense
      fallback={
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-16 text-center text-sm text-ink/60">
          Loading formulations...
        </div>
      }
    >
      <ShopClient brands={brands} initialProducts={products} />
    </Suspense>
  );
}
