'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, User, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { fetchProducts } from '@/services/api';
import { Product } from '@/types/store';

export const AccountModal: React.FC = () => {
  const { isAccountOpen, setIsAccountOpen, wishlist } = useStore();
  const [savedProducts, setSavedProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!isAccountOpen || wishlist.length === 0) {
      setSavedProducts([]);
      return;
    }
    let active = true;
    fetchProducts().then((all) => {
      if (active) {
        setSavedProducts(all.filter((p) => wishlist.includes(p.id)));
      }
    });
    return () => {
      active = false;
    };
  }, [isAccountOpen, wishlist]);

  if (!isAccountOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div
        className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
        onClick={() => setIsAccountOpen(false)}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Customer Account Preview"
        className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-ink/10 p-6"
      >
        <button
          type="button"
          onClick={() => setIsAccountOpen(false)}
          className="absolute top-4 right-4 w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-sage"
          aria-label="Close account modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-full bg-sage text-forest inline-flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif text-xl font-bold text-ink">Customer Account</h2>
            <p className="text-xs text-ink/60">Authentication ready for future backend phase</p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-sage/65 border border-botanical/15 text-xs text-ink/80 leading-relaxed mb-4">
          Customer sign-in, order tracking, and saved addresses will connect to the upcoming
          Node.js + MongoDB backend. Your wishlist and bag are saved locally in this browser.
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-ink mb-2.5">
            <Heart className="w-4 h-4 text-forest" />
            <span>Saved Wishlist ({wishlist.length})</span>
          </div>

          {savedProducts.length === 0 ? (
            <p className="text-xs text-ink/60 py-3">
              Tap the heart icon on any product card to save formulations here.
            </p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {savedProducts.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  onClick={() => setIsAccountOpen(false)}
                  className="flex items-center justify-between p-2 rounded-lg bg-cream hover:bg-sage/60 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <img src={p.image} alt={p.name} className="w-9 h-9 rounded object-cover" />
                    <div>
                      <p className="text-xs font-semibold text-ink">{p.name}</p>
                      <p className="text-[11px] text-ink/60">{p.brandName}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-forest">₹{p.price}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
