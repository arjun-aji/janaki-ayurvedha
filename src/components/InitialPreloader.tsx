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
        <img
          src="/India%20Ayurveda%20Store%20Logo.png"
          alt="India Ayurveda Store"
          className="h-16 sm:h-20 w-auto object-contain"
        />

        <div>
          <p className="font-serif text-lg sm:text-xl font-bold tracking-tight text-forest leading-none">
            India Ayurveda Store
          </p>
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-botanical mt-1.5">
            Ancient Ayurveda Wellness • Janaki Ayurvedha Store
          </p>
        </div>

        <div className="w-40 h-1 rounded-full bg-sage overflow-hidden mt-1">
          <div className="h-full w-1/2 rounded-full bg-forest animate-preloader-sweep" />
        </div>
      </div>
    </div>
  );
};
