import React from 'react';
import { CoffeeItem } from '../types/kiosk';
import { CoffeeImage } from './CoffeeImage';
import { ArrowRightIcon } from './Icons';
import { formatCurrency } from '../lib/currency';

interface InteractiveCoffeeVisualProps {
  featuredCoffee: CoffeeItem;
  onSelectFeatured: (coffee: CoffeeItem) => void;
  className?: string;
}

export const InteractiveCoffeeVisual: React.FC<InteractiveCoffeeVisualProps> = ({
  featuredCoffee,
  onSelectFeatured,
  className = '',
}) => {
  return (
    <div
      className={`relative flex items-center justify-center select-none ${className}`}
    >
      {/* Warm Espresso Bar Backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full blur-[100px] opacity-60"
        style={{
          background:
            'radial-gradient(circle, rgba(226, 193, 133, 0.18) 0%, rgba(166, 114, 58, 0.06) 48%, transparent 72%)',
        }}
      />

      {/* Sculptural Coffee Showcase */}
      <div
        className="relative w-full max-w-[340px] sm:max-w-[380px] transition-transform duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none"
        style={{
          transform: 'perspective(1200px) rotateX(-1deg)',
        }}
      >
        <button
          type="button"
          onClick={() => onSelectFeatured(featuredCoffee)}
          aria-label={`Customize ${featuredCoffee.name}`}
          className="group relative block w-full aspect-[4/5] rounded-[28px] overflow-hidden border border-[#E7CFA0]/20 bg-[#1B1511] text-left shadow-[0_40px_90px_-20px_rgba(0,0,0,0.95)] cursor-pointer"
        >
          <CoffeeImage
            src={featuredCoffee.imageUrl}
            alt={featuredCoffee.name}
            loading="eager"
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14100D]/95 via-[#14100D]/15 to-transparent"
          />

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-3">
            <div>
              <p className="font-serifDisplay text-2xl sm:text-[26px] leading-tight text-[#F7F1E7]">
                {featuredCoffee.name}
              </p>
              <p className="mt-1 text-xs text-[#D3C7B8]">{featuredCoffee.notes}</p>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4B475] px-3 py-1.5 font-mono text-xs font-semibold text-[#17120E] tabular-nums flex-shrink-0 transition-colors group-hover:bg-[#F0D9AA]">
              <span>{formatCurrency(featuredCoffee.price)}</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </span>
          </div>
        </button>
      </div>
    </div>
  );
};
