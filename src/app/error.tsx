'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';

export default function AppError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Storefront route error:', error);
  }, [error]);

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
          onClick={() => reset()}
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
