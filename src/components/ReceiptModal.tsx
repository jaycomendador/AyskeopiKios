import React, { useEffect } from 'react';
import { CartItem, OrderType } from '../types/kiosk';
import { CheckIcon } from './Icons';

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
        className="w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto kiosk-card rounded-2xl p-6 sm:p-8 text-center"
      >
        <div className="w-12 h-12 rounded-2xl bg-[#241F17] border border-[#C9A86A]/60 text-[#E7CFA0] inline-flex items-center justify-center mb-4">
          <CheckIcon className="w-5 h-5" />
        </div>

        <div className="flex items-center justify-center mb-3">
          <span className="px-3 py-1 rounded-full bg-[#1E1B16] border border-[#2F2A22] text-xs font-semibold text-[#E7CFA0]">
            Payment Confirmed &bull; {orderType === 'DINE IN' ? 'Dine In' : 'Take Out'}
          </span>
        </div>

        <h2
          id="receipt-title"
          className="font-display text-5xl sm:text-6xl font-bold text-[#E7CFA0] tracking-tight tabular-nums my-2"
        >
          #{orderNumber}
        </h2>

        <p className="text-xs sm:text-sm text-[#A8A296] max-w-[38ch] mx-auto leading-relaxed">
          Your pickup number is queued. Watch the espresso bar screen for preparation updates.
        </p>

        {/* Itemized Ticket */}
        <div className="mt-6 bg-[#131210] border border-[#25221E] rounded-xl p-4 text-left space-y-3 max-h-52 overflow-y-auto">
          {items.map((item) => (
            <div
              key={item.cartId}
              className="flex items-start justify-between gap-3 text-xs border-b border-[#221F1B] pb-2.5 last:border-none last:pb-0"
            >
              <div>
                <div className="font-bold text-[#F4F1EA] tabular-nums">
                  {item.quantity} &times; {item.coffee.name}
                </div>
                <div className="text-[11px] text-[#A8A296] mt-0.5">
                  {item.customization.size} &bull; {item.customization.ice} &bull;{' '}
                  {item.customization.sweetness}
                </div>
                {item.customization.addOns.length > 0 && (
                  <div className="text-[11px] text-[#D2B274] mt-0.5">
                    + {item.customization.addOns.map((a) => a.label).join(', ')}
                  </div>
                )}
              </div>
              <div className="font-mono font-semibold text-[#E7CFA0] tabular-nums flex-shrink-0">
                ${(item.unitPrice * item.quantity).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="mt-4 pt-4 border-t border-[#24211D] space-y-1.5 text-xs">
          <div className="flex justify-between text-[#A8A296]">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-[#A8A296]">
            <span>Tax (8.5%)</span>
            <span className="font-mono tabular-nums">${tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-baseline text-base font-bold text-[#F4F1EA] pt-2 border-t border-[#24211D]">
            <span>Total Paid</span>
            <span className="font-mono text-lg text-[#E7CFA0] tabular-nums">
              ${total.toFixed(2)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onStartNewOrder}
          className="mt-6 w-full btn-gold min-h-[48px] rounded-xl text-sm font-bold tracking-[0.03em] cursor-pointer"
        >
          Start New Order
        </button>
      </div>
    </div>
  );
};
