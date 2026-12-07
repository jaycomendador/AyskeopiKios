import React, { useEffect } from 'react';
import { CartItem, OrderType } from '../types/kiosk';
import { CheckIcon } from './Icons';
import { formatCurrency } from '../lib/currency';

interface ReceiptModalProps {
  orderNumber: string;
  orderType: OrderType;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  onStartNewOrder: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  orderNumber,
  orderType,
  items,
  subtotal,
  tax,
  total,
  onStartNewOrder,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onStartNewOrder();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStartNewOrder]);

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-title"
        className="w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto kiosk-card rounded-3xl p-6 sm:p-8 text-center"
      >
        <div className="w-12 h-12 rounded-2xl bg-[#292018] border border-[#E2C185]/55 text-[#F0D9AA] inline-flex items-center justify-center mb-4">
          <CheckIcon className="w-5 h-5" />
        </div>

        <div className="flex items-center justify-center mb-3">
          <span className="px-3.5 py-1 rounded-full bg-[#221A14] border border-[#362B22] text-xs font-semibold text-[#F0D9AA]">
            Payment Confirmed &bull; {orderType === 'DINE IN' ? 'Dine In' : 'Take Out'}
          </span>
        </div>

        <h2
          id="receipt-title"
          className="font-serifDisplay text-5xl sm:text-6xl text-[#E2C185] tracking-tight tabular-nums my-2"
        >
          #{orderNumber}
        </h2>

        <p className="text-xs sm:text-sm text-[#C8BCAE] max-w-[38ch] mx-auto leading-relaxed">
          Your pickup number is queued. Watch the cold bar display as our baristas finish your pours.
        </p>

        {/* Itemized Ticket */}
        <div className="mt-6 bg-[#15100D] border border-[#2B221B] rounded-2xl p-4 text-left space-y-3 max-h-52 overflow-y-auto">
          {items.map((item) => (
            <div
              key={item.cartId}
              className="flex items-start justify-between gap-3 text-xs border-b border-[#251D17] pb-2.5 last:border-none last:pb-0"
            >
              <div>
                <div className="font-bold text-[#F7F1E7] tabular-nums">
                  {item.quantity} &times; {item.coffee.name}
                </div>
                <div className="text-[11px] text-[#C8BCAE] mt-0.5">
                  {item.customization.size} &bull; {item.customization.ice} &bull;{' '}
                  {item.customization.sweetness} &bull; {item.customization.milk}
                </div>
                {item.customization.addOns.length > 0 && (
                  <div className="text-[11px] text-[#E2C185] mt-0.5">
                    + {item.customization.addOns.map((a) => a.label).join(', ')}
                  </div>
                )}
              </div>
              <div className="font-mono font-semibold text-[#E2C185] tabular-nums flex-shrink-0">
                {formatCurrency(item.unitPrice * item.quantity)}
              </div>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="mt-4 pt-4 border-t border-[#2B221B] space-y-1.5 text-xs">
          <div className="flex justify-between text-[#C8BCAE]">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#C8BCAE]">
            <span>Tax (8.5%)</span>
            <span className="font-mono tabular-nums">{formatCurrency(tax)}</span>
          </div>
          <div className="flex justify-between items-baseline text-base font-bold text-[#F7F1E7] pt-2 border-t border-[#2B221B]">
            <span>Total Paid</span>
            <span className="font-mono text-lg text-[#E2C185] tabular-nums">
              {formatCurrency(total)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onStartNewOrder}
          className="mt-6 w-full btn-gold min-h-[48px] rounded-full text-sm font-bold tracking-[0.02em] cursor-pointer"
        >
          Start New Order
        </button>
      </div>
    </div>
  );
};
