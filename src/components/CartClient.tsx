'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export const CartClient: React.FC = () => {
  const { cart, cartSubtotal, updateQuantity, removeFromCart } = useStore();
  const router = useRouter();

  const estimatedShipping = cartSubtotal >= 999 || cartSubtotal === 0 ? 0 : 60;
  const estimatedTotal = cartSubtotal + estimatedShipping;

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-10">
      <h1 className="font-serif text-3xl font-bold text-ink mb-6">Your Shopping Bag</h1>

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl border border-ink/10 p-12 text-center">
          <ShoppingBag className="w-10 h-10 text-botanical mx-auto mb-3" />
          <h2 className="font-serif text-xl font-bold text-ink mb-2">Your bag is empty</h2>
          <p className="text-sm text-ink/65 mb-6">
            Explore our classical Ayurvedic formulations to add items to your bag.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-forest text-white text-sm font-semibold hover:bg-botanical transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-8 space-y-3.5">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="bg-white rounded-2xl border border-ink/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <Link
                    href={`/product/${item.slug}`}
                    className="w-20 h-20 rounded-xl bg-cream overflow-hidden shrink-0"
                  >
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </Link>
                  <div>
                    <p className="text-xs font-medium text-botanical">{item.brandName}</p>
                    <Link
                      href={`/product/${item.slug}`}
                      className="font-serif text-lg font-bold text-ink hover:text-forest"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-ink/60">Pack: {item.variantLabel}</p>
                    <p className="text-sm font-semibold text-ink mt-1">₹{item.price} each</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5">
                  <div className="inline-flex items-center gap-3 bg-cream border border-ink/10 rounded-full px-3 py-1.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.variantId, -1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-sm font-bold min-w-[16px] text-center">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.variantId, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[76px]">
                    <p className="text-base font-bold text-ink">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.variantId)}
                      className="inline-flex items-center gap-1 text-xs text-ink/55 hover:text-red-700 mt-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline pt-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Continue Shopping</span>
            </Link>
          </div>

          <aside className="lg:col-span-4 bg-white rounded-2xl border border-ink/10 p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-ink">Order Summary</h2>
            <div className="space-y-2.5 text-sm text-ink/80">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Shipping</span>
                <span>{estimatedShipping === 0 ? 'Free (above ₹999)' : `₹${estimatedShipping}`}</span>
              </div>
              <div className="pt-3 border-t border-ink/10 flex justify-between text-base font-bold text-ink">
                <span>Estimated Total</span>
                <span>₹{estimatedTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push('/checkout')}
              className="w-full py-3 px-6 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold transition-colors"
            >
              Proceed to Checkout
            </button>
          </aside>
        </div>
      )}
    </div>
  );
};
