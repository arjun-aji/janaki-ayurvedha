'use client';

import React, { useEffect, useState } from 'react';

const GLOBAL_RETRY_KEY = 'janaki_global_retry_at';

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [reloading, setReloading] = useState(true);

  useEffect(() => {
    console.error('Global route error:', error);
    try {
      const last = Number(sessionStorage.getItem(GLOBAL_RETRY_KEY) || '0');
      if (Date.now() - last > 12_000) {
        sessionStorage.setItem(GLOBAL_RETRY_KEY, String(Date.now()));
        window.location.reload();
        return;
      }
    } catch {
      // Ignore storage errors
    }
    setReloading(false);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-[#F8F7F0] text-[#1C281D] px-4">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold">Janaki Ayurvedha Store</h1>
          <p className="text-sm text-[#1C281D]/70">
            {reloading
              ? 'Reconnecting cleanly...'
              : 'The page encountered a temporary network glitch. Please tap Reload to continue.'}
          </p>
          {!reloading && (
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
          )}
        </div>
      </body>
    </html>
  );
}
