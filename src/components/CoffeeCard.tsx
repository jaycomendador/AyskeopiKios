import React, { useEffect, useRef, useState } from 'react';
import { CoffeeItem } from '../types/kiosk';
import { CoffeeImage } from './CoffeeImage';
import { CheckIcon, PlusIcon, SlidersIcon } from './Icons';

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
    <article className="kiosk-card rounded-2xl overflow-hidden flex flex-col justify-between group transition-colors duration-200 hover:border-[#3A352D]">
      <div>
        {/* Photographic Header */}
        <div className="relative aspect-[4/3] w-full bg-[#141311] overflow-hidden border-b border-[#25221E]">
          <CoffeeImage
            src={coffee.imageUrl}
            alt={coffee.name}
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />

          <div
            className="absolute inset-0 bg-gradient-to-t from-[#11100E]/75 via-transparent to-transparent pointer-events-none"
            aria-hidden="true"
          />

          {coffee.badge && (
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#14120F]/90 border border-[#C9A86A]/45 text-[11px] font-semibold tracking-[0.04em] text-[#E7CFA0]">
              {coffee.badge}
            </span>
          )}

          <span className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded-md bg-[#14120F]/85 text-[11px] font-mono text-[#C7C0B3] tabular-nums">
            {coffee.calories} kcal
          </span>
        </div>

        {/* Drink Copy & Notes */}
        <div className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-bold text-[#F4F1EA] leading-snug">{coffee.name}</h3>
            <span className="font-mono text-sm font-semibold text-[#E7CFA0] tabular-nums flex-shrink-0 pt-0.5">
              ${coffee.price.toFixed(2)}
            </span>
          </div>

          <p className="text-xs font-medium text-[#D2B274] mt-1.5">{coffee.notes}</p>
          <p className="text-xs text-[#A8A296] mt-2 leading-relaxed line-clamp-2">
            {coffee.description}
          </p>
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-[#24211D] grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onCustomize(coffee)}
          className="btn-secondary min-h-[42px] px-2.5 rounded-xl text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <SlidersIcon className="w-3.5 h-3.5 text-[#D4B475] flex-shrink-0" />
          <span>Customize</span>
        </button>

        <button
          type="button"
          onClick={handleQuickAdd}
          className={`min-h-[42px] px-2.5 rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            justAdded
              ? 'bg-[#28231A] text-[#E7CFA0] border border-[#D4B475]'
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
