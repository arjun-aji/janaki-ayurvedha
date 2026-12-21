'use client';

import React from 'react';

export default function GlobalError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-[#F8F7F0] text-[#1C281D] px-4">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold">Janaki Ayurvedha Store</h1>
          <p className="text-sm text-[#1C281D]/70">
            The page encountered a temporary loading glitch. Please refresh to continue.
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="px-5 py-2.5 rounded-full bg-[#123F20] text-white text-sm font-semibold"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-full border border-[#123F20]/30 text-[#123F20] text-sm font-semibold"
            >
              Reload
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
