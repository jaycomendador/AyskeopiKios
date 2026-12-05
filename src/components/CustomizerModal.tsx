import React, { useEffect, useState } from 'react';
import {
  AddOnOption,
  CartCustomization,
  CoffeeItem,
  CupSize,
  IceLevel,
  MilkBase,
  SweetnessLevel,
} from '../types/kiosk';
import {
  ADD_ON_OPTIONS,
  MILK_PRICE_DELTA,
  SIZE_PRICE_DELTA,
  calculateUnitPrice,
} from '../data/menuData';
import { CoffeeImage } from './CoffeeImage';
import { CheckIcon, CloseIcon, MinusIcon, PlusIcon } from './Icons';

interface CustomizerModalProps {
  coffee: CoffeeItem;
  onClose: () => void;
  onConfirmAdd: (coffee: CoffeeItem, quantity: number, customization: CartCustomization) => void;
}

const CUP_SIZES: CupSize[] = ['Regular (12oz)', 'Large (16oz)', 'Kiosk XL (20oz)'];
const ICE_LEVELS: IceLevel[] = ['Regular Crystal Ice', 'Less Ice', 'Extra Ice'];
const SWEETNESS_LEVELS: SweetnessLevel[] = [
  '100% Classic',
  '75% Balanced',
  '50% Light',
  '0% Unsweetened',
];
const MILK_BASES: MilkBase[] = ['Whole Dairy', 'Oat Barista', 'Almond Milk', 'No Milk'];

export const CustomizerModal: React.FC<CustomizerModalProps> = ({
  coffee,
  onClose,
  onConfirmAdd,
}) => {
  const [size, setSize] = useState<CupSize>('Large (16oz)');
  const [ice, setIce] = useState<IceLevel>('Regular Crystal Ice');
  const [sweetness, setSweetness] = useState<SweetnessLevel>('100% Classic');
  const [milk, setMilk] = useState<MilkBase>('Whole Dairy');
  const [selectedAddOns, setSelectedAddOns] = useState<AddOnOption[]>([]);
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const toggleAddOn = (option: AddOnOption) => {
    setSelectedAddOns((prev) =>
      prev.some((item) => item.id === option.id)
        ? prev.filter((item) => item.id !== option.id)
        : [...prev, option]
    );
  };

  const unitPrice = calculateUnitPrice(coffee, {
    size,
    milk,
    addOns: selectedAddOns,
  });
  const lineTotal = unitPrice * quantity;

  const handleAdd = () => {
    onConfirmAdd(coffee, quantity, {
      size,
      ice,
      sweetness,
      milk,
      addOns: selectedAddOns,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 select-none"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="customizer-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl kiosk-card rounded-2xl overflow-hidden flex flex-col max-h-[92dvh]"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#151412] border-b border-[#25221E] flex items-center justify-between gap-4 flex-shrink-0">
          <div className="min-w-0">
            <h2
              id="customizer-title"
              className="font-display text-xl sm:text-2xl font-bold text-[#F4F1EA] truncate"
            >
              {coffee.name}
            </h2>
            <p className="text-xs text-[#A8A296] mt-0.5">
              {coffee.categoryLabel} &bull; Customize your drink
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close customizer"
            className="w-10 h-10 rounded-xl bg-[#1F1D1A] border border-[#302C26] text-[#C7C0B3] hover:text-[#F4F1EA] hover:border-[#C9A86A]/60 inline-flex items-center justify-center cursor-pointer flex-shrink-0 transition-colors"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Preview Summary */}
          <div className="md:col-span-4 bg-[#141311] rounded-xl border border-[#25221E] overflow-hidden flex flex-col justify-between">
            <div>
              <div className="aspect-[4/3] md:aspect-[4/5] w-full overflow-hidden border-b border-[#25221E]">
                <CoffeeImage src={coffee.imageUrl} alt={coffee.name} />
              </div>
              <div className="p-4">
                <p className="text-xs font-medium text-[#D2B274]">{coffee.notes}</p>
                <p className="text-xs text-[#A8A296] leading-relaxed mt-2">
                  {coffee.description}
                </p>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#24211D] flex items-center justify-between text-xs">
              <span className="text-[#8E887D]">Base nutrition</span>
              <span className="font-mono text-[#C7C0B3] tabular-nums">{coffee.calories} kcal</span>
            </div>
          </div>

          {/* Right Customization Controls */}
          <div className="md:col-span-8 space-y-6">
            {/* Cup Size */}
            <section aria-labelledby="size-heading">
              <h3 id="size-heading" className="text-xs font-semibold text-[#C7C0B3] mb-2.5">
                Cup Size
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {CUP_SIZES.map((s) => {
                  const delta = SIZE_PRICE_DELTA[s];
                  const active = size === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSize(s)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer min-h-[54px] ${
                        active
                          ? 'bg-[#241F17] border-[#C9A86A] text-[#F4F1EA]'
                          : 'bg-[#171614] border-[#2A2723] text-[#A8A296] hover:border-[#3F3A32] hover:text-[#F4F1EA]'
                      }`}
                    >
                      <div className="text-xs font-bold">{s}</div>
                      <div className="font-mono text-[11px] text-[#D4B475] mt-0.5 tabular-nums">
                        {delta === 0 ? 'Included' : `+$${delta.toFixed(2)}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Crystal Ice Level */}
            <section aria-labelledby="ice-heading">
              <h3 id="ice-heading" className="text-xs font-semibold text-[#C7C0B3] mb-2.5">
                Crystal Ice
              </h3>
              <div className="grid grid-cols-3 gap-2.5">
                {ICE_LEVELS.map((level) => {
                  const active = ice === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setIce(level)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-h-[44px] ${
                        active
                          ? 'bg-[#241F17] border-[#C9A86A] text-[#E7CFA0]'
                          : 'bg-[#171614] border-[#2A2723] text-[#A8A296] hover:border-[#3F3A32] hover:text-[#F4F1EA]'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Sweetness */}
            <section aria-labelledby="sweetness-heading">
              <h3 id="sweetness-heading" className="text-xs font-semibold text-[#C7C0B3] mb-2.5">
                Sweetness
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {SWEETNESS_LEVELS.map((sw) => {
                  const active = sweetness === sw;
                  return (
                    <button
                      key={sw}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSweetness(sw)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-h-[44px] ${
                        active
                          ? 'bg-[#241F17] border-[#C9A86A] text-[#E7CFA0]'
                          : 'bg-[#171614] border-[#2A2723] text-[#A8A296] hover:border-[#3F3A32] hover:text-[#F4F1EA]'
                      }`}
                    >
                      {sw}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Milk & Cream Base */}
            <section aria-labelledby="milk-heading">
              <h3 id="milk-heading" className="text-xs font-semibold text-[#C7C0B3] mb-2.5">
                Milk &amp; Cream Base
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {MILK_BASES.map((m) => {
                  const delta = MILK_PRICE_DELTA[m];
                  const active = milk === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setMilk(m)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer min-h-[54px] ${
                        active
                          ? 'bg-[#241F17] border-[#C9A86A] text-[#F4F1EA]'
                          : 'bg-[#171614] border-[#2A2723] text-[#A8A296] hover:border-[#3F3A32] hover:text-[#F4F1EA]'
                      }`}
                    >
                      <div className="text-xs font-bold">{m}</div>
                      <div className="font-mono text-[11px] text-[#D4B475] mt-0.5 tabular-nums">
                        {delta === 0 ? 'Included' : `+$${delta.toFixed(2)}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Craft Add-Ons */}
            <section aria-labelledby="addons-heading">
              <h3 id="addons-heading" className="text-xs font-semibold text-[#C7C0B3] mb-2.5">
                Craft Add-Ons <span className="text-[#8E887D] font-normal">(optional)</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ADD_ON_OPTIONS.map((opt) => {
                  const checked = selectedAddOns.some((a) => a.id === opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleAddOn(opt)}
                      className={`px-3.5 py-3 rounded-xl border flex items-center justify-between gap-3 text-xs font-semibold transition-colors cursor-pointer min-h-[46px] ${
                        checked
                          ? 'bg-[#241F17] border-[#C9A86A] text-[#F4F1EA]'
                          : 'bg-[#171614] border-[#2A2723] text-[#A8A296] hover:border-[#3F3A32] hover:text-[#F4F1EA]'
                      }`}
                    >
                      <span className="flex items-center gap-2 text-left">
                        <span
                          className={`w-4 h-4 rounded border inline-flex items-center justify-center flex-shrink-0 ${
                            checked
                              ? 'bg-[#D4B475] border-[#D4B475] text-[#14120F]'
                              : 'border-[#4A443B]'
                          }`}
                        >
                          {checked && <CheckIcon className="w-3 h-3" />}
                        </span>
                        <span>{opt.label}</span>
                      </span>
                      <span className="font-mono text-[#D4B475] tabular-nums flex-shrink-0">
                        +${opt.price.toFixed(2)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>

        {/* Sticky Action Footer */}
        <div className="px-5 sm:px-6 py-4 bg-[#141311] border-t border-[#24211D] flex flex-wrap items-center justify-between gap-4 flex-shrink-0">
          <div className="inline-flex items-center gap-2 bg-[#1A1815] border border-[#2B2722] rounded-xl p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="w-10 h-10 rounded-lg text-[#F4F1EA] hover:bg-[#272420] disabled:text-[#635E56] disabled:hover:bg-transparent disabled:cursor-not-allowed inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <MinusIcon className="w-4 h-4" />
            </button>
            <span className="w-9 text-center font-mono font-bold text-base tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="w-10 h-10 rounded-lg text-[#F4F1EA] hover:bg-[#272420] inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <PlusIcon className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="btn-gold px-7 py-3.5 rounded-xl text-sm font-bold tracking-[0.02em] cursor-pointer min-h-[48px] tabular-nums flex-1 sm:flex-initial"
          >
            Add to Order &mdash; ${lineTotal.toFixed(2)}
          </button>
        </div>
      </div>
    </div>
  );
};
