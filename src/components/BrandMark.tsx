import React from 'react';

interface BrandMarkProps {
  inverted?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ inverted = false }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Mortar & botanical leaf emblem matching reference */}
      <svg
        width="36"
        height="34"
        viewBox="0 0 40 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Left & right leaves rising from mortar */}
        <path
          d="M19 16C19 16 12 13.5 9.5 7.5C15 6.5 19 11 19 16Z"
          fill={inverted ? '#C5E85A' : '#4E7B34'}
        />
        <path
          d="M21 16C21 16 28 13.5 30.5 7.5C25 6.5 21 11 21 16Z"
          fill={inverted ? '#93C447' : '#285C2B'}
        />
        {/* Pestle handle */}
        <path
          d="M26.5 6.5L22 16"
          stroke={inverted ? '#EDF2E5' : '#123F20'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Mortar bowl */}
        <path
          d="M8.5 17.5H31.5C31.2 24.4 26.8 29 20 29C13.2 29 8.8 24.4 8.5 17.5Z"
          fill={inverted ? '#EDF2E5' : '#123F20'}
        />
        {/* Mortar base */}
        <rect
          x="13.5"
          y="30.2"
          width="13"
          height="3"
          rx="1.5"
          fill={inverted ? '#C5E85A' : '#285C2B'}
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-serif text-[23px] font-bold tracking-tight ${
            inverted ? 'text-white' : 'text-ink'
          }`}
        >
          Janaki
        </span>
        <span
          className={`text-[11px] font-semibold tracking-tight -mt-0.5 ${
            inverted ? 'text-sage' : 'text-ink/85'
          }`}
        >
          Ayurvedha Store
        </span>
        <span
          className={`text-[8.5px] font-medium tracking-[0.14em] mt-0.5 ${
            inverted ? 'text-limeaccent' : 'text-botanical'
          }`}
        >
          | Oushadhi |
        </span>
      </div>
    </div>
  );
};
