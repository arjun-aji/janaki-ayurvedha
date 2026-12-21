'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export const InitialPreloader: React.FC = () => {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  const [fading, setFading] = useState(Boolean(isAdmin));
  const [hidden, setHidden] = useState(Boolean(isAdmin));

  useEffect(() => {
    if (isAdmin) {
      setFading(true);
      setHidden(true);
      return;
    }

    let settled = false;
    const minTimerReady = { done: false };
    const docReady = { done: document.readyState === 'complete' };

    const dismiss = () => {
      if (settled) return;
      settled = true;
      setFading(true);
      setTimeout(() => setHidden(true), 360);
    };

    const tryDismiss = () => {
      if (minTimerReady.done && docReady.done) {
        dismiss();
      }
    };

    const minTimer = setTimeout(() => {
      minTimerReady.done = true;
      tryDismiss();
    }, 550);

    const maxTimer = setTimeout(() => {
      dismiss();
    }, 1500);

    const onLoad = () => {
      docReady.done = true;
      tryDismiss();
    };

    if (!docReady.done) {
      window.addEventListener('load', onLoad, { once: true });
    }

    return () => {
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
      window.removeEventListener('load', onLoad);
    };
  }, [isAdmin]);

  if (hidden) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-cream text-ink transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-4 px-6 text-center">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-forest/15 border-t-forest animate-spin" />
          <div className="w-11 h-11 rounded-full bg-sage flex items-center justify-center">
            <svg
              viewBox="0 0 36 36"
              fill="none"
              className="w-6 h-6"
              aria-hidden="true"
            >
              <path
                d="M18 6C15 10.5 14.5 15 18 19.5C21.5 15 21 10.5 18 6Z"
                fill="#285C2B"
              />
              <path
                d="M8.5 11.5C12.5 11.5 15.5 14 17 18.5C12.5 18.5 9.5 16 8.5 11.5Z"
                fill="#4D8A3F"
              />
              <path
                d="M27.5 11.5C23.5 11.5 20.5 14 19 18.5C23.5 18.5 26.5 16 27.5 11.5Z"
                fill="#4D8A3F"
              />
              <path
                d="M7 21C7 27.5 11.8 31.5 18 31.5C24.2 31.5 29 27.5 29 21H7Z"
                fill="#123F20"
              />
            </svg>
          </div>
        </div>

        <div>
          <p className="font-serif text-2xl sm:text-[26px] font-bold tracking-tight text-forest leading-none">
            Janaki
          </p>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-botanical mt-1.5">
            Ayurvedha Store • Oushadhi
          </p>
        </div>

        <div className="w-36 h-1 rounded-full bg-sage overflow-hidden mt-1">
          <div className="h-full w-1/2 rounded-full bg-forest animate-preloader-sweep" />
        </div>
      </div>
    </div>
  );
};
