import React, { useState } from 'react';

interface CoffeeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export const CoffeeImage: React.FC<CoffeeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full bg-[#1B1511] flex flex-col items-center justify-center p-4 text-center">
        <svg viewBox="0 0 40 40" className="w-9 h-9 text-[#C9A86A]/70 mb-2" fill="none" aria-hidden="true">
          <path
            d="M11 13h18l-2 17a2.5 2.5 0 01-2.5 2.2h-9A2.5 2.5 0 0113 30l-2-17z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path d="M9.5 10.5h21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <ellipse cx="20" cy="21.5" rx="2.8" ry="4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className="text-[11px] font-medium text-[#A8A296] line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#1B1511]">
      <img
        src={src}
        alt={alt}
        loading={loading}
        onError={() => setFailed(true)}
        className={className}
      />
    </div>
  );
};
