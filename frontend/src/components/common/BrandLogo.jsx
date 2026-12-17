import React from 'react';

/**
 * Custom clinical brand mark combining a blood droplet silhouette with a lifeline pulse.
 */
const BrandLogo = ({ size = 'md', showSubtitle = true }) => {
  const boxSizes = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-10 h-10 rounded-xl',
    lg: 'w-12 h-12 rounded-2xl',
  };

  return (
    <div className="flex items-center gap-2.5 group">
      <div
        className={`${boxSizes[size] || boxSizes.md} bg-brand-500 flex items-center justify-center text-white shadow-crimson transition-transform duration-200 group-hover:scale-105 shrink-0`}
      >
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 2.5C12 2.5 5.5 9.8 5.5 14.5C5.5 18.09 8.41 21 12 21C15.59 21 18.5 18.09 18.5 14.5C18.5 9.8 12 2.5 12 2.5Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 14.8H10.3L11.4 12.6L12.7 16.8L13.8 14.8H15.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="leading-none">
        <span className="text-lg font-extrabold text-slate-900 tracking-tight block">
          Blood<span className="text-brand-500">Finder</span>
        </span>
        {showSubtitle && (
          <span className="text-[10px] text-slate-500 block uppercase tracking-[0.14em] font-semibold mt-0.5">
            Emergency Network
          </span>
        )}
      </div>
    </div>
  );
};

export default BrandLogo;

