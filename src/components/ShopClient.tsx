'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { fetchProducts, filterAndSortProducts } from '@/services/api';
import { Brand, Product } from '@/types/store';

const PAGE_SIZE = 12;

interface ShopClientProps {
  brands: Brand[];
  initialProducts?: Product[];
}

export const ShopClient: React.FC<ShopClientProps> = ({ brands, initialProducts }) => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const paramBrand = searchParams.get('brand') || 'all';
  const paramQuery = searchParams.get('q') || '';

  const [selectedBrand, setSelectedBrand] = useState(paramBrand);
  const [searchTerm, setSearchTerm] = useState(paramQuery);
  const [maxPrice, setMaxPrice] = useState<number>(3500);
  const [sortBy, setSortBy] = useState<'popularity' | 'price-asc' | 'price-desc'>('popularity');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [allProducts, setAllProducts] = useState<Product[]>(initialProducts ?? []);
  const [loading, setLoading] = useState(!initialProducts);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedBrand(searchParams.get('brand') || 'all');
    setSearchTerm(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    if (initialProducts) {
      setAllProducts(initialProducts);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetchProducts().then((data) => {
      if (active) {
        setAllProducts(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [initialProducts]);

  const products = useMemo(() => {
    return filterAndSortProducts(allProducts, {
      brandId: selectedBrand,
      search: searchTerm,
      maxPrice,
      sortBy
    });
  }, [allProducts, selectedBrand, searchTerm, maxPrice, sortBy]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedBrand, searchTerm, maxPrice, sortBy]);

  const handleBrandChange = (brandId: string) => {
    setSelectedBrand(brandId);
    const next = new URLSearchParams(searchParams.toString());
    if (brandId === 'all') next.delete('brand');
    else next.set('brand', brandId);
    const qs = next.toString();
    router.replace(qs ? `/shop?${qs}` : '/shop', { scroll: false });
  };

  const resetAllFilters = () => {
    setSelectedBrand('all');
    setSearchTerm('');
    setMaxPrice(3500);
    setSortBy('popularity');
    router.replace('/shop', { scroll: false });
  };

  const visibleProducts = products.slice(0, visibleCount);
  const activeBrandObj = brands.find((b) => b.id === selectedBrand);

  const FilterPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="font-serif text-base font-bold text-ink mb-3">Filter by Brand</h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => handleBrandChange('all')}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
              selectedBrand === 'all'
                ? 'bg-forest text-white font-semibold'
                : 'text-ink/80 hover:bg-sage'
            }`}
          >
            All Brands
          </button>
          {brands.map((brand) => (
            <button
              key={brand.id}
              type="button"
              onClick={() => handleBrandChange(brand.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                selectedBrand === brand.id
                  ? 'bg-forest text-white font-semibold'
                  : 'text-ink/80 hover:bg-sage'
              }`}
            >
              {brand.name}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-ink/10">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-serif text-base font-bold text-ink">Max Price</h3>
          <span className="text-sm font-semibold text-forest">₹{maxPrice}</span>
        </div>
        <input
          type="range"
          min={100}
          max={3500}
          step={50}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum price filter"
          className="w-full accent-forest cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-ink/55 mt-1">
          <span>₹100</span>
          <span>₹3,500</span>
        </div>
      </div>

      <button
        type="button"
        onClick={resetAllFilters}
        className="w-full py-2 px-4 rounded-full border border-forest/30 text-forest text-xs font-semibold hover:bg-sage transition-colors"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <>
      <div className="bg-forest text-white py-9 sm:py-11">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-7">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-limeaccent mb-1.5">
            AYURVEDHA DISPENSARY
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">
            {activeBrandObj ? activeBrandObj.name : 'Shop Ayurvedic Formulations'}
          </h1>
          <p className="text-sm text-sage/85 mt-2 max-w-xl">
            {activeBrandObj
              ? activeBrandObj.description
              : 'Filter by heritage Ayurvedic brand, price range, or formulation keyword.'}
          </p>
        </div>
      </div>

      <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <aside className="hidden lg:block lg:col-span-3">
            <div className="bg-white rounded-2xl border border-ink/10 p-5 sticky top-24">
              {FilterPanel}
            </div>
          </aside>

          <div className="lg:col-span-9">
            <div className="bg-white rounded-2xl border border-ink/10 p-3.5 sm:p-4 mb-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search products or benefits..."
                  aria-label="Search shop products"
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-cream/70 border border-ink/10 text-sm focus:outline-none focus:border-forest"
                />
              </div>

              <div className="flex items-center gap-2.5 justify-between sm:justify-end">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sage text-forest text-xs font-semibold"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filters
                </button>

                <span className="text-xs text-ink/60 whitespace-nowrap">
                  {products.length} {products.length === 1 ? 'product' : 'products'}
                </span>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  aria-label="Sort products"
                  className="px-3 py-2 rounded-xl bg-cream/70 border border-ink/10 text-xs sm:text-sm text-ink focus:outline-none focus:border-forest"
                >
                  <option value="popularity">Sort: Popularity</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-72 rounded-2xl bg-sage/50 animate-pulse border border-ink/5"
                  />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-2xl border border-ink/10 p-10 text-center">
                <Filter className="w-8 h-8 text-botanical mx-auto mb-3" />
                <h2 className="font-serif text-xl font-bold text-ink mb-1">
                  No formulations match your filters
                </h2>
                <p className="text-sm text-ink/65 mb-5">
                  Try widening your price range or clearing the selected brand filter.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-5 py-2.5 rounded-full bg-forest text-white text-sm font-semibold hover:bg-botanical transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-5">
                  {visibleProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {visibleCount < products.length && (
                  <div className="mt-8 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                      className="px-6 py-2.5 rounded-full border border-forest text-forest text-sm font-semibold hover:bg-forest hover:text-white transition-colors"
                    >
                      Load More Products ({products.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-ink/50"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-80 max-w-full bg-white h-full p-5 overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-ink/10">
              <h2 className="font-serif text-lg font-bold text-ink">Filter Products</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-full hover:bg-sage"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </>
  );
};
