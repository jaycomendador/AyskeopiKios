import React, { useEffect, useState } from 'react';
import {
  AddOnOption,
  CartCustomization,
  CartItem,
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
import { formatCurrency } from '../lib/currency';

interface CustomizerModalProps {
  coffee: CoffeeItem;
  editingItem?: CartItem | null;
  onClose: () => void;
  onConfirmAdd: (
    coffee: CoffeeItem,
    quantity: number,
    customization: CartCustomization,
    replacingCartId?: string
  ) => void;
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
  editingItem = null,
  onClose,
  onConfirmAdd,
}) => {
  const [size, setSize] = useState<CupSize>(editingItem?.customization.size ?? 'Regular (12oz)');
  const [ice, setIce] = useState<IceLevel>(
    editingItem?.customization.ice ?? 'Regular Crystal Ice'
  );
  const [sweetness, setSweetness] = useState<SweetnessLevel>(
    editingItem?.customization.sweetness ?? '100% Classic'
  );
  const [milk, setMilk] = useState<MilkBase>(editingItem?.customization.milk ?? 'Whole Dairy');
  const [selectedAddOns, setSelectedAddOns] = useState<AddOnOption[]>(
    editingItem?.customization.addOns ?? []
  );
  const [quantity, setQuantity] = useState<number>(editingItem?.quantity ?? 1);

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

  const handleConfirm = () => {
    onConfirmAdd(
      coffee,
      quantity,
      {
        size,
        ice,
        sweetness,
        milk,
        addOns: selectedAddOns,
      },
      editingItem?.cartId
    );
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
        className="w-full max-w-4xl kiosk-card rounded-3xl overflow-hidden flex flex-col max-h-[92dvh]"
      >
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 bg-[#17120E] border-b border-[#2B221B] flex items-center justify-between gap-4 flex-shrink-0">
          <div className="min-w-0">
            <h2
              id="customizer-title"
              className="font-serifDisplay text-2xl sm:text-3xl text-[#F7F1E7] truncate"
            >
              {coffee.name}
            </h2>
            <p className="text-xs text-[#C8BCAE] mt-0.5">
              {coffee.categoryLabel} &bull; {coffee.notes}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close customizer"
            className="w-10 h-10 rounded-full bg-[#231B16] border border-[#382D24] text-[#C8BCAE] hover:text-[#F7F1E7] hover:border-[#E2C185]/60 inline-flex items-center justify-center cursor-pointer flex-shrink-0 transition-colors"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Drink Preview */}
          <div className="md:col-span-4 bg-[#16110E] rounded-2xl border border-[#2B221B] overflow-hidden flex flex-col justify-between">
            <div>
              <div className="aspect-[4/3] md:aspect-[4/5] w-full overflow-hidden border-b border-[#2B221B]">
                <CoffeeImage src={coffee.imageUrl} alt={coffee.name} />
              </div>
              <div className="p-4">
                <p className="text-xs font-semibold text-[#E2C185]">About this pour</p>
                <p className="text-xs text-[#C8BCAE] leading-relaxed mt-1.5">
                  {coffee.description}
                </p>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#261E18] flex items-center justify-between text-xs">
              <span className="text-[#A89C8E]">Base nutrition</span>
              <span className="font-mono text-[#D6C9B9] tabular-nums">{coffee.calories} kcal</span>
            </div>
          </div>

          {/* Right Customization Steps */}
          <div className="md:col-span-8 space-y-6">
            {/* Cup Size */}
            <section aria-labelledby="size-heading">
              <h3 id="size-heading" className="text-xs font-semibold text-[#D6C9B9] mb-2.5">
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
                      className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer min-h-[54px] ${
                        active
                          ? 'bg-[#292018] border-[#E2C185] text-[#F7F1E7]'
                          : 'bg-[#18130F] border-[#2F261F] text-[#C8BCAE] hover:border-[#493B30] hover:text-[#F7F1E7]'
                      }`}
                    >
                      <div className="text-xs font-bold">{s}</div>
                      <div className="font-mono text-[11px] text-[#E2C185] mt-0.5 tabular-nums">
                        {delta === 0 ? 'Base price' : `+${formatCurrency(delta)}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Crystal Ice Level */}
            <section aria-labelledby="ice-heading">
              <h3 id="ice-heading" className="text-xs font-semibold text-[#D6C9B9] mb-2.5">
                Crystal Ice
              </h3>
              <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2.5">
                {ICE_LEVELS.map((level) => {
                  const active = ice === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setIce(level)}
                      className={`py-2.5 px-3 rounded-2xl border text-xs font-semibold transition-colors cursor-pointer min-h-[44px] ${
                        active
                          ? 'bg-[#292018] border-[#E2C185] text-[#F0D9AA]'
                          : 'bg-[#18130F] border-[#2F261F] text-[#C8BCAE] hover:border-[#493B30] hover:text-[#F7F1E7]'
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
              <h3 id="sweetness-heading" className="text-xs font-semibold text-[#D6C9B9] mb-2.5">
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
                      className={`py-2.5 px-3 rounded-2xl border text-xs font-semibold transition-colors cursor-pointer min-h-[44px] ${
                        active
                          ? 'bg-[#292018] border-[#E2C185] text-[#F0D9AA]'
                          : 'bg-[#18130F] border-[#2F261F] text-[#C8BCAE] hover:border-[#493B30] hover:text-[#F7F1E7]'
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
              <h3 id="milk-heading" className="text-xs font-semibold text-[#D6C9B9] mb-2.5">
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
                      className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer min-h-[54px] ${
                        active
                          ? 'bg-[#292018] border-[#E2C185] text-[#F7F1E7]'
                          : 'bg-[#18130F] border-[#2F261F] text-[#C8BCAE] hover:border-[#493B30] hover:text-[#F7F1E7]'
                      }`}
                    >
                      <div className="text-xs font-bold">{m}</div>
                      <div className="font-mono text-[11px] text-[#E2C185] mt-0.5 tabular-nums">
                        {delta === 0 ? 'Included' : `+${formatCurrency(delta)}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Craft Add-Ons */}
            <section aria-labelledby="addons-heading">
              <h3 id="addons-heading" className="text-xs font-semibold text-[#D6C9B9] mb-2.5">
                Craft Add-Ons <span className="text-[#A89C8E] font-normal">(optional)</span>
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
                      className={`px-3.5 py-3 rounded-2xl border flex items-center justify-between gap-3 text-xs font-semibold transition-colors cursor-pointer min-h-[46px] ${
                        checked
                          ? 'bg-[#292018] border-[#E2C185] text-[#F7F1E7]'
                          : 'bg-[#18130F] border-[#2F261F] text-[#C8BCAE] hover:border-[#493B30] hover:text-[#F7F1E7]'
                      }`}
                    >
                      <span className="flex items-center gap-2 text-left">
                        <span
                          className={`w-4 h-4 rounded border inline-flex items-center justify-center flex-shrink-0 ${
                            checked
                              ? 'bg-[#E2C185] border-[#E2C185] text-[#17120E]'
                              : 'border-[#54463A]'
                          }`}
                        >
                          {checked && <CheckIcon className="w-3 h-3" />}
                        </span>
                        <span>{opt.label}</span>
                      </span>
                      <span className="font-mono text-[#E2C185] tabular-nums flex-shrink-0">
                        +{formatCurrency(opt.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>

        {/* Sticky Action Footer */}
        <div className="px-5 sm:px-7 py-4 bg-[#17120E] border-t border-[#2B221B] flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center justify-between sm:justify-start gap-4">
            <div className="inline-flex items-center gap-2 bg-[#1F1813] border border-[#342A22] rounded-full p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="w-9 h-9 rounded-full text-[#F7F1E7] hover:bg-[#2C221A] disabled:text-[#706458] disabled:hover:bg-transparent disabled:cursor-not-allowed inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                <MinusIcon className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-mono font-bold text-sm tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="w-9 h-9 rounded-full text-[#F7F1E7] hover:bg-[#2C221A] inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                <PlusIcon className="w-4 h-4" />
              </button>
            </div>

            <p className="hidden lg:block text-xs text-[#C8BCAE] truncate max-w-xs">
              {size} &bull; {ice} &bull; {sweetness} &bull; {milk}
            </p>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="btn-gold px-7 py-3.5 rounded-full text-sm font-bold tracking-[0.02em] cursor-pointer min-h-[48px] tabular-nums"
          >
            {editingItem ? 'Update Item' : 'Add to Order'} &mdash; {formatCurrency(lineTotal)}
          </button>
        </div>
      </div>
    </div>
  );
};
