import React from 'react';
import { OrderType } from '../types/kiosk';

interface OrderModeSwitchProps {
  value: OrderType;
  onChange: (mode: OrderType) => void;
}

const MODES: { value: OrderType; label: string }[] = [
  { value: 'DINE IN', label: 'Dine In' },
  { value: 'TAKE OUT', label: 'Take Out' },
];

export const OrderModeSwitch: React.FC<OrderModeSwitchProps> = ({ value, onChange }) => {
  return (
    <div
      role="group"
      aria-label="Service mode"
      className="inline-flex items-center rounded-xl bg-[#1A1815] p-1 border border-[#2B2722] flex-shrink-0"
    >
      {MODES.map((mode) => {
        const active = value === mode.value;
        return (
          <button
            key={mode.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(mode.value)}
            className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-semibold tracking-[0.04em] uppercase whitespace-nowrap transition-colors cursor-pointer min-h-[34px] sm:min-h-[36px] ${
              active
                ? 'bg-[#29241D] text-[#E7CFA0] border border-[#C9A86A]/45 shadow-sm'
                : 'text-[#9E978B] border border-transparent hover:text-[#F4F1EA]'
            }`}
          >
            {mode.label}
          </button>
        );
      })}
    </div>
  );
};
