'use client';

import React, { useEffect, useState } from 'react';

const GLOBAL_COUNT_KEY = 'janaki_global_retry_count';
const GLOBAL_TIME_KEY = 'janaki_global_retry_at';
const MAX_AUTO_RETRIES = 4;

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    console.error('Global retry triggered:', error);

    let count = 0;
    try {
      const lastTime = Number(sessionStorage.getItem(GLOBAL_TIME_KEY) || '0');
      const prevCount = Number(sessionStorage.getItem(GLOBAL_COUNT_KEY) || '0');
      count = Date.now() - lastTime < 25_000 ? prevCount : 0;
    } catch {
      count = 0;
    }

    if (count >= MAX_AUTO_RETRIES) {
      setExhausted(true);
      return;
    }

    const nextCount = count + 1;
    try {
      sessionStorage.setItem(GLOBAL_COUNT_KEY, String(nextCount));
      sessionStorage.setItem(GLOBAL_TIME_KEY, String(Date.now()));
    } catch {
      // Ignore storage restrictions
    }

    const delayMs = nextCount === 1 ? 200 : Math.min(1800, nextCount * 450);
    const timer = setTimeout(() => {
      if (nextCount === 1) {
        reset();
      } else {
        window.location.replace(window.location.href);
      }
    }, delayMs);

    return () => clearTimeout(timer);
  }, [error, reset]);

  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-[#F8F7F0] text-[#1C281D] px-4 font-sans">
        <div className="max-w-md text-center space-y-4">
          <div className="w-10 h-10 mx-auto rounded-full border-2 border-[#123F20]/20 border-t-[#123F20] animate-spin" />
          <p className="text-base font-semibold text-[#123F20]">Janaki Ayurvedha Store</p>
          <p className="text-xs text-[#1C281D]/65">Loading storefront...</p>
          {exhausted && (
            <button
              type="button"
              onClick={() => {
                try {
                  sessionStorage.removeItem(GLOBAL_COUNT_KEY);
                } catch {
                  // Ignore
                }
                window.location.replace(window.location.href);
              }}
              className="px-6 py-2.5 rounded-full bg-[#123F20] text-white text-sm font-semibold"
            >
              Tap to Refresh
            </button>
          )}
        </div>
      </body>
    </html>
  );
}
