'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart
  } = useStore();
  const router = useRouter();

  if (!isCartOpen) return null;

  const estimatedShipping = cartSubtotal >= 999 || cartSubtotal === 0 ? 0 : 60;
  const estimatedTotal = cartSubtotal + estimatedShipping;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-ink/45 backdrop-blur-[2px]"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />

      <aside
        className="relative z-10 w-full max-w-[400px] bg-white h-full flex flex-col border-l border-ink/10"
        aria-label="Shopping Bag"
      >
        <div className="px-5 py-4 border-b border-ink/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-forest" />
            <h2 className="font-serif text-xl font-bold text-ink">Your Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-sage text-ink"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {cart.length === 0 ? (
            <div className="text-center py-14">
              <p className="text-sm text-ink/65 mb-4">Your shopping bag is currently empty.</p>
              <Link
                href="/shop"
                onClick={() => setIsCartOpen(false)}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-forest text-white text-sm font-medium hover:bg-botanical transition-colors"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex items-center gap-3 p-3 rounded-xl bg-cream border border-ink/10"
              >
                <Link
                  href={`/product/${item.slug}`}
                  onClick={() => setIsCartOpen(false)}
                  className="w-16 h-16 rounded-lg overflow-hidden bg-white shrink-0 border border-ink/5"
                >
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="block font-semibold text-sm text-ink truncate hover:text-forest"
                  >
                    {item.name}
                  </Link>
                  <p className="text-[11.5px] text-ink/60">
                    {item.brandName} • {item.variantLabel}
                  </p>

                  <div className="mt-2 inline-flex items-center gap-2.5 bg-white border border-ink/10 rounded-full px-2 py-0.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.variantId, -1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="p-0.5 text-ink/75 hover:text-forest"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-semibold min-w-[14px] text-center">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.variantId, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="p-0.5 text-ink/75 hover:text-forest"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="text-sm font-bold text-ink">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId, item.variantId)}
                    aria-label={`Remove ${item.name}`}
                    className="text-ink/45 hover:text-red-700 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-5 border-t border-ink/10 bg-cream/60 space-y-3">
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-ink/75">
              <span>Subtotal</span>
              <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-ink/75">
              <span>Estimated Delivery</span>
              <span>{estimatedShipping === 0 ? 'Free' : `₹${estimatedShipping}`}</span>
            </div>
            <div className="flex justify-between font-bold text-base text-ink pt-1 border-t border-ink/10">
              <span>Estimated Total</span>
              <span>₹{estimatedTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                router.push('/cart');
              }}
              className="py-2.5 px-4 rounded-full border border-forest/30 text-forest text-xs font-semibold hover:bg-sage transition-colors"
            >
              View Full Bag
            </button>
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={() => {
                setIsCartOpen(false);
                router.push('/checkout');
              }}
              className="py-2.5 px-4 rounded-full bg-forest text-white text-xs font-semibold hover:bg-botanical transition-colors disabled:opacity-45"
            >
              Checkout
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
