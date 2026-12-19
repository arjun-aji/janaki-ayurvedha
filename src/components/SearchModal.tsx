'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { fetchProducts } from '@/services/api';
import { Product } from '@/types/store';

export const SearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen } = useStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const router = useRouter();

  useEffect(() => {
    if (!isSearchOpen) return;
    let active = true;
    fetchProducts({ search: query }).then((list) => {
      if (active) setResults(list.slice(0, 6));
    });
    return () => {
      active = false;
    };
  }, [query, isSearchOpen]);

  if (!isSearchOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchOpen(false);
    router.push(`/shop${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div
        className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
        onClick={() => setIsSearchOpen(false)}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search Ayurvedic Formulations"
        className="relative z-10 w-full max-w-lg bg-white rounded-2xl border border-ink/10 p-5 sm:p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl font-bold text-ink">Search Store</h2>
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-sage"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="relative mb-4">
          <Search className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Chyawanprash, Kottakkal, Kumkumadi, Hair..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-ink/15 bg-cream/60 text-sm focus:outline-none focus:border-forest"
          />
        </form>

        <div className="space-y-2 max-h-72 overflow-y-auto">
          {results.length === 0 ? (
            <p className="text-sm text-ink/60 py-4 text-center">
              No matching formulations found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setIsSearchOpen(false);
                  router.push(`/product/${item.slug}`);
                }}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-sage/60 text-left transition-colors"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-lg object-cover bg-cream shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{item.name}</p>
                  <p className="text-xs text-ink/60 truncate">
                    {item.brandName} • {item.shortDescription}
                  </p>
                </div>
                <span className="text-sm font-bold text-forest">₹{item.price}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
