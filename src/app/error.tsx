'use client';

import React, { useEffect, useState } from 'react';

const RETRY_COUNT_KEY = 'janaki_route_retry_count';
const RETRY_TIME_KEY = 'janaki_route_retry_at';
const MAX_AUTO_RETRIES = 4;

export default function AppError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    console.error('Route retry triggered:', error);

    let count = 0;
    try {
      const lastTime = Number(sessionStorage.getItem(RETRY_TIME_KEY) || '0');
      const prevCount = Number(sessionStorage.getItem(RETRY_COUNT_KEY) || '0');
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
      sessionStorage.setItem(RETRY_COUNT_KEY, String(nextCount));
      sessionStorage.setItem(RETRY_TIME_KEY, String(Date.now()));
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
    <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-10 space-y-6">
      <div className="animate-pulse space-y-6">
        <div className="h-9 w-64 rounded-xl bg-sage/70" />
        <div className="h-4 w-80 max-w-full rounded-lg bg-sage/50" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-60 rounded-2xl bg-sage/50 border border-ink/5" />
          ))}
        </div>
      </div>

      {exhausted && (
        <div className="text-center pt-4">
          <button
            type="button"
            onClick={() => {
              try {
                sessionStorage.removeItem(RETRY_COUNT_KEY);
              } catch {
                // Ignore
              }
              window.location.replace(window.location.href);
            }}
            className="px-6 py-2.5 rounded-full bg-forest text-white text-sm font-semibold hover:bg-botanical transition-colors"
          >
            Tap to Refresh Page
          </button>
        </div>
      )}
    </div>
  );
}
