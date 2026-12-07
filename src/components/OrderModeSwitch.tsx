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
      className="inline-flex items-center rounded-full bg-[#1D1713] p-1 border border-[#342A22] flex-shrink-0"
    >
      {MODES.map((mode) => {
        const active = value === mode.value;
        return (
          <button
            key={mode.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(mode.value)}
            className={`px-1.5 min-[360px]:px-2.5 sm:px-4 py-1.5 rounded-full text-[10px] min-[360px]:text-[11px] sm:text-xs font-semibold tracking-[0.02em] sm:tracking-[0.03em] whitespace-nowrap transition-colors cursor-pointer min-h-[44px] ${
              active
                ? 'bg-[#2E241C] text-[#F2DEC0] border border-[#E2C185]/45 shadow-sm'
                : 'text-[#B8AB9B] border border-transparent hover:text-[#F7F1E7]'
            }`}
          >
            {mode.label}
          </button>
        );
      })}
    </div>
  );
};
