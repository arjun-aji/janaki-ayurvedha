import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface SectionHeadingProps {
  title: string;
  actionLabel?: string;
  actionTo?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  title,
  actionLabel,
  actionTo
}) => {
  return (
    <div className="flex items-center gap-3 sm:gap-4 mb-5">
      <div className="flex items-center gap-2 shrink-0">
        <svg
          width="24"
          height="18"
          viewBox="0 0 28 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M13 18C13 18 4 16 2 7C9 5 13 11 13 18Z" fill="#4E7B34" />
          <path d="M14 18C14 18 23 14 26 4C18 4 14 10 14 18Z" fill="#285C2B" />
        </svg>
        <h2 className="font-serif text-[22px] sm:text-[26px] font-bold text-ink tracking-tight">
          {title}
        </h2>
      </div>

      <div className="h-px bg-ink/15 flex-1 hidden sm:block" />

      {actionLabel && actionTo && (
        <Link
          href={actionTo}
          className="ml-auto sm:ml-0 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink/80 hover:text-forest transition-colors shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
};
