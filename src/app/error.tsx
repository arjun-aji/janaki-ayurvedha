'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

const RETRY_KEY = 'janaki_route_retry_at';

export default function AppError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [autoRecovering, setAutoRecovering] = useState(true);

  useEffect(() => {
    console.error('Storefront route error:', error);
    try {
      const lastRetry = Number(sessionStorage.getItem(RETRY_KEY) || '0');
      if (Date.now() - lastRetry > 10_000) {
        sessionStorage.setItem(RETRY_KEY, String(Date.now()));
        const timer = setTimeout(() => {
          reset();
          setAutoRecovering(false);
        }, 250);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore sessionStorage restrictions
    }
    setAutoRecovering(false);
  }, [error, reset]);

  if (autoRecovering) {
    return (
      <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-16 space-y-4 animate-pulse">
        <div className="h-8 w-56 rounded-xl bg-sage/70" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-56 rounded-2xl bg-sage/50" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-botanical mb-2">
        Janaki Ayurvedha Store
      </p>
      <h1 className="font-serif text-3xl font-bold text-ink mb-3">
        Page took a moment to respond
      </h1>
      <p className="text-sm text-ink/70 mb-6 leading-relaxed">
        There was a temporary network or loading interruption. Tap retry to load this page smoothly.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-6 py-2.5 rounded-full bg-forest text-white text-sm font-semibold hover:bg-botanical transition-colors"
        >
          Retry Page
        </button>
        <Link
          href="/"
          className="px-6 py-2.5 rounded-full border border-forest/30 text-forest text-sm font-semibold hover:bg-sage transition-colors"
        >
          Go to Home
        </Link>
      </div>
    </div>
  );
}
