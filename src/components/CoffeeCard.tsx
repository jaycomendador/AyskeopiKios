import React, { useEffect, useRef, useState } from 'react';
import { CoffeeItem } from '../types/kiosk';
import { CoffeeImage } from './CoffeeImage';
import { CheckIcon, PlusIcon, SlidersIcon } from './Icons';
import { formatCurrency } from '../lib/currency';

interface CoffeeCardProps {
  coffee: CoffeeItem;
  onCustomize: (coffee: CoffeeItem) => void;
  onQuickAdd: (coffee: CoffeeItem) => void;
}

export const CoffeeCard: React.FC<CoffeeCardProps> = ({
  coffee,
  onCustomize,
  onQuickAdd,
}) => {
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleQuickAdd = () => {
    onQuickAdd(coffee);
    setJustAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setJustAdded(false);
      timerRef.current = null;
    }, 950);
  };

  return (
    <article className="kiosk-card rounded-2xl overflow-hidden flex flex-col justify-between group transition-colors duration-200 hover:border-[#4B3D32]">
      <div>
        {/* Clickable Drink Preview */}
        <button
          type="button"
          onClick={() => onCustomize(coffee)}
          aria-label={`Customize ${coffee.name}`}
          className="block w-full text-left cursor-pointer focus-visible:ring-inset"
        >
          <div className="relative aspect-[16/10] w-full bg-[#17120E] overflow-hidden border-b border-[#2B221B]">
            <CoffeeImage
              src={coffee.imageUrl}
              alt={coffee.name}
              className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />

            <div
              className="absolute inset-0 bg-gradient-to-t from-[#14100D]/70 via-transparent to-transparent pointer-events-none"
              aria-hidden="true"
            />

            {coffee.badge && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#14100D]/90 border border-[#E2C185]/40 text-[11px] font-semibold tracking-[0.02em] text-[#F0D9AA]">
                {coffee.badge}
              </span>
            )}
          </div>

          <div className="p-4 sm:p-5 pb-3">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-bold text-[#F7F1E7] leading-snug group-hover:text-[#F0D9AA] transition-colors">
                {coffee.name}
              </h3>
              <span className="font-mono text-sm font-semibold text-[#E2C185] tabular-nums flex-shrink-0 pt-0.5">
                {formatCurrency(coffee.price)}
              </span>
            </div>

            <p className="text-xs font-medium text-[#E2C185]/90 mt-1">{coffee.notes}</p>
            <p className="text-xs text-[#C8BCAE] mt-2 leading-relaxed line-clamp-2">
              {coffee.description}
            </p>
            <p className="text-[11px] text-[#9E9184] mt-2 tabular-nums">
              {coffee.categoryLabel} &bull; {coffee.calories} kcal
            </p>
          </div>
        </button>
      </div>

      {/* Action Footer */}
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-[#2B221B] grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onCustomize(coffee)}
          className="btn-secondary min-h-[42px] px-2.5 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <SlidersIcon className="w-3.5 h-3.5 text-[#E2C185] flex-shrink-0" />
          <span>Customize</span>
        </button>

        <button
          type="button"
          onClick={handleQuickAdd}
          className={`min-h-[42px] px-2.5 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            justAdded
              ? 'bg-[#2B2219] text-[#F0D9AA] border border-[#E2C185]'
              : 'btn-gold'
          }`}
        >
          {justAdded ? (
            <>
              <CheckIcon className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Added</span>
            </>
          ) : (
            <>
              <PlusIcon className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Quick Add</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
};
