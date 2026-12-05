import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md';
  compactMobile?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', compactMobile = false }) => {
  const boxSize = size === 'sm' ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-9 h-9 sm:w-10 sm:h-10';
  const iconSize = size === 'sm' ? 'w-4 h-4 sm:w-5 sm:h-5' : 'w-5 h-5 sm:w-[22px] sm:h-[22px]';

  return (
    <div className="flex items-center gap-2.5 sm:gap-3 select-none min-w-0">
      <div
        className={`${boxSize} rounded-xl bg-[#1C1915] border border-[#C9A86A]/45 flex items-center justify-center flex-shrink-0 shadow-sm`}
      >
        <svg viewBox="0 0 36 36" className={iconSize} fill="none" aria-hidden="true">
          <path
            d="M9.5 12h17l-1.9 14.8a2.4 2.4 0 01-2.4 2.1h-8.4a2.4 2.4 0 01-2.4-2.1L9.5 12z"
            fill="#D4B475"
          />
          <rect x="8" y="8.5" width="20" height="2.4" rx="1.2" fill="#E7CFA0" />
          <ellipse cx="18" cy="20.2" rx="3" ry="4.1" fill="#161411" />
          <path
            d="M18 16.7c-.7 2.2.7 4.8 0 7"
            stroke="#D4B475"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none min-w-0">
        <span className="font-display font-bold tracking-[0.12em] sm:tracking-[0.14em] text-sm sm:text-lg text-[#F4F1EA]">
          AYSKEOPI
        </span>
        <span
          className={`text-[11px] font-medium tracking-[0.04em] text-[#A8A296] mt-0.5 ${
            compactMobile ? 'hidden sm:block' : ''
          }`}
        >
          Cold Brew Kiosk
        </span>
      </div>
    </div>
  );
};
