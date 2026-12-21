'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, CreditCard, Info, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { submitStoreOrder } from '@/services/api';
import { CheckoutFormData } from '@/types/store';

export const CheckoutClient: React.FC = () => {
  const { cart, cartSubtotal, clearCart, showToast } = useStore();
  const [formData, setFormData] = useState<CheckoutFormData>({
    customerName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: 'Kerala',
    pincode: '',
    paymentMethod: 'razorpay_placeholder',
    notes: ''
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormData, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [draftResult, setDraftResult] = useState<{
    draftReference: string;
    subtotal: number;
  } | null>(null);

  const shipping = cartSubtotal >= 999 || cartSubtotal === 0 ? 0 : 60;
  const total = cartSubtotal + shipping;

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof CheckoutFormData, string>> = {};
    if (!formData.customerName.trim()) nextErrors.customerName = 'Full name is required';
    if (!formData.email.trim() || !formData.email.includes('@'))
      nextErrors.email = 'Valid email is required';
    if (!/^\+?[\d\s-]{10,15}$/.test(formData.phone.trim()))
      nextErrors.phone = 'Enter a valid 10-digit phone number';
    if (!formData.address.trim()) nextErrors.address = 'Delivery address is required';
    if (!formData.city.trim()) nextErrors.city = 'City is required';
    if (!formData.state.trim()) nextErrors.state = 'State is required';
    if (!/^\d{6}$/.test(formData.pincode.trim()))
      nextErrors.pincode = 'Enter a valid 6-digit Indian pincode';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Your shopping bag is empty', 'warning');
      return;
    }
    if (!validate()) {
      showToast('Please check the highlighted delivery fields', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const order = await submitStoreOrder(formData, cart);
      setDraftResult({ draftReference: order.orderNumber, subtotal: order.total });
      clearCart();
      showToast(`Order ${order.orderNumber} received!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to place order', 'warning');
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = (field: keyof CheckoutFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-10">
      <h1 className="font-serif text-3xl font-bold text-ink mb-2">Checkout</h1>
      <p className="text-sm text-ink/65 mb-7">
        Frontend checkout preview — Razorpay & order confirmation APIs will connect here in the
        backend phase.
      </p>

      {draftResult ? (
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-botanical/25 p-8 text-center">
          <CheckCircle2 className="w-12 h-12 text-forest mx-auto mb-3" />
          <h2 className="font-serif text-2xl font-bold text-ink mb-2">
            Order Received
          </h2>
          <p className="text-sm text-ink/75 mb-4">
            Order Reference: <strong>{draftResult.draftReference}</strong>. Your order has been
            saved for our Varkala dispensary team (online payment gateway integration is reserved
            for the upcoming release).
          </p>
          <div className="p-4 rounded-xl bg-sage/60 text-xs text-ink/80 text-left space-y-1 mb-6">
            <p>
              <strong>Customer:</strong> {formData.customerName} ({formData.phone})
            </p>
            <p>
              <strong>Delivery:</strong> {formData.address}, {formData.city}, {formData.state} -{' '}
              {formData.pincode}
            </p>
            <p>
              <strong>Selected Method:</strong>{' '}
              {formData.paymentMethod.replace('_placeholder', '').toUpperCase()}
            </p>
            <p>
              <strong>Estimated Total:</strong> ₹{draftResult.subtotal.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setDraftResult(null)}
              className="px-5 py-2.5 rounded-full border border-forest text-forest text-sm font-semibold"
            >
              Edit Details
            </button>
            <Link
              href="/shop"
              className="px-5 py-2.5 rounded-full bg-forest text-white text-sm font-semibold"
            >
              Continue Browsing
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl border border-ink/10 p-6 space-y-4">
              <h2 className="font-serif text-xl font-bold text-ink">Delivery Information</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Customer Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.customerName}
                    onChange={(e) => updateField('customerName', e.target.value)}
                    placeholder="e.g., Ananya Nair"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-ink/15 bg-cream/50 text-sm focus:outline-none focus:border-forest"
                  />
                  {errors.customerName && (
                    <p className="text-xs text-red-700 mt-1">{errors.customerName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-ink/15 bg-cream/50 text-sm focus:outline-none focus:border-forest"
                  />
                  {errors.email && <p className="text-xs text-red-700 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-ink/15 bg-cream/50 text-sm focus:outline-none focus:border-forest"
                  />
                  {errors.phone && <p className="text-xs text-red-700 mt-1">{errors.phone}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Delivery Address *
                  </label>
                  <textarea
                    rows={2}
                    value={formData.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    placeholder="House / Street / Landmark"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-ink/15 bg-cream/50 text-sm focus:outline-none focus:border-forest"
                  />
                  {errors.address && <p className="text-xs text-red-700 mt-1">{errors.address}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">City *</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder="e.g., Varkala"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-ink/15 bg-cream/50 text-sm focus:outline-none focus:border-forest"
                  />
                  {errors.city && <p className="text-xs text-red-700 mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">State *</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-ink/15 bg-cream/50 text-sm focus:outline-none focus:border-forest"
                  />
                  {errors.state && <p className="text-xs text-red-700 mt-1">{errors.state}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">Pincode *</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={formData.pincode}
                    onChange={(e) => updateField('pincode', e.target.value)}
                    placeholder="695141"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-ink/15 bg-cream/50 text-sm focus:outline-none focus:border-forest"
                  />
                  {errors.pincode && <p className="text-xs text-red-700 mt-1">{errors.pincode}</p>}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-ink/10 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-ink">Payment Method</h2>
                <span className="inline-flex items-center gap-1 text-xs text-botanical font-medium">
                  <Lock className="w-3.5 h-3.5" />
                  Integration Ready
                </span>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    id: 'razorpay_placeholder',
                    title: 'UPI / Cards / NetBanking (Razorpay Ready)',
                    desc: 'Gateway hook reserved for upcoming backend integration.'
                  },
                  {
                    id: 'upi_placeholder',
                    title: 'Direct Store UPI / WhatsApp Confirmation',
                    desc: 'Confirm stock with Varkala dispensary before payment.'
                  },
                  {
                    id: 'cod_placeholder',
                    title: 'Pay at Store Pickup (Varkala)',
                    desc: 'Reserve items for counter pickup at Janaki Ayurvedha Store.'
                  }
                ].map((option) => (
                  <label
                    key={option.id}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                      formData.paymentMethod === option.id
                        ? 'border-forest bg-sage/50'
                        : 'border-ink/15 hover:bg-cream'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={formData.paymentMethod === option.id}
                      onChange={() =>
                        updateField('paymentMethod', option.id as CheckoutFormData['paymentMethod'])
                      }
                      className="mt-1 accent-forest"
                    />
                    <div>
                      <p className="text-sm font-semibold text-ink">{option.title}</p>
                      <p className="text-xs text-ink/65">{option.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              <div className="flex items-start gap-2 p-3 rounded-xl bg-sage text-xs text-ink/80">
                <Info className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                <span>
                  Checkout interface only: no real order is placed and no payment gateway charge is
                  triggered at this stage.
                </span>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 bg-white rounded-2xl border border-ink/10 p-6 space-y-5 sticky top-24">
            <h2 className="font-serif text-xl font-bold text-ink">Order Summary</h2>

            {cart.length === 0 ? (
              <p className="text-sm text-ink/65">
                No items in bag.{' '}
                <Link href="/shop" className="text-forest font-semibold underline">
                  Browse products
                </Link>
              </p>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-lg object-cover bg-cream shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-ink truncate">{item.name}</p>
                        <p className="text-xs text-ink/60">
                          {item.variantLabel} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-ink shrink-0">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-4 border-t border-ink/10 space-y-2 text-sm text-ink/80">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Shipping</span>
                <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
              </div>
              <div className="pt-2 border-t border-ink/10 flex justify-between text-base font-bold text-ink">
                <span>Total Payable</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={cart.length === 0 || submitting}
              className="w-full py-3 px-6 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-45"
            >
              <CreditCard className="w-4 h-4" />
              <span>{submitting ? 'Submitting Order...' : 'Place Store Order'}</span>
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink/55">
              <ShieldCheck className="w-3.5 h-3.5 text-botanical" />
              Ready for Razorpay &amp; Resend transactional integration
            </p>
            <div className="pt-2 border-t border-ink/10 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-forest">
              <Link href="/return-refund-policy" className="hover:underline">
                Return &amp; Refund Policy
              </Link>
              <Link href="/cancellation-policy" className="hover:underline">
                Cancellation Policy
              </Link>
              <Link href="/shipping-policy" className="hover:underline">
                Shipping Policy
              </Link>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
};
