'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Lock, LogOut, RefreshCw, ShoppingBag } from 'lucide-react';
import { OrdersManagerPanel } from '@/components/admin/OrdersManagerPanel';
import { useStore } from '@/context/StoreContext';
import { Order } from '@/types/store';

export const DedicatedOrdersClient: React.FC = () => {
  const { showToast } = useStore();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { orders?: Order[] };
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch('/api/admin/auth', { cache: 'no-store' })
      .then((res) => res.json() as Promise<{ authenticated?: boolean }>)
      .then((data) => {
        const ok = Boolean(data.authenticated);
        setAuthenticated(ok);
        if (ok) loadOrders();
      })
      .catch(() => setAuthenticated(false));
  }, [loadOrders]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode })
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      setAuthError(err.error || 'Authentication failed');
      return;
    }
    setAuthenticated(true);
    setPasscode('');
    showToast('Signed in to Orders Manager');
    loadOrders();
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setAuthenticated(false);
    showToast('Signed out', 'info');
  };

  if (authenticated === null) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center text-sm text-ink/65">
        Checking Orders Manager session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <form
          onSubmit={handleLogin}
          className="bg-white rounded-2xl border border-ink/10 p-7 space-y-5"
        >
          <div className="w-11 h-11 rounded-full bg-sage text-forest inline-flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-ink">
              Orders Management Login
            </h1>
            <p className="text-xs text-ink/65 mt-1">
              Enter your Janaki Ayurvedha Store admin passcode to view and manage customer orders.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink/75 mb-1">
              Admin Passcode
            </label>
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter admin passcode"
              className="w-full px-3.5 py-2.5 rounded-xl border border-ink/15 bg-cream/60 text-sm focus:outline-none focus:border-forest"
            />
            {authError && <p className="text-xs text-red-700 mt-1">{authError}</p>}
          </div>
          <button
            type="submit"
            className="w-full py-2.5 px-5 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold transition-colors"
          >
            Sign In to Orders
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-8 sm:py-10 space-y-6">
      <div className="bg-forest text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-limeaccent">
            <ShoppingBag className="w-4 h-4" />
            <span>JANAKI AYURVEDHA STORE ORDERS</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold mt-1">
            Order Management &amp; Fulfilment
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to CMS</span>
          </Link>
          <button
            type="button"
            onClick={loadOrders}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-limeaccent text-forest text-xs font-semibold hover:bg-[#d2f070] disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/25 text-xs font-semibold hover:bg-white/10"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <OrdersManagerPanel orders={orders} onRefresh={loadOrders} />
    </div>
  );
};
