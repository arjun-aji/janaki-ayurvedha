'use client';

import React from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 w-max max-w-[92vw]"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-forest text-white text-xs sm:text-sm font-medium border border-limeaccent/30"
        >
          {toast.tone === 'info' ? (
            <Info className="w-4 h-4 text-limeaccent shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-limeaccent shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      ))}
    </div>
  );
};
