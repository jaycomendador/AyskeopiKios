import React from 'react';
import { CartItem, OrderType } from '../types/kiosk';
import { CoffeeImage } from './CoffeeImage';
import { CloseIcon, MinusIcon, PlusIcon, TrashIcon, TrayIcon } from './Icons';

interface OrderTrayProps {
  orderType: OrderType;
  cart: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  totalCups: number;
  onUpdateQuantity: (cartId: string, delta: number) => void;
  onClearCart: () => void;
  onCheckout: () => void;
  onCloseDrawer?: () => void;
}

export const OrderTray: React.FC<OrderTrayProps> = ({
  orderType,
  cart,
  subtotal,
  tax,
  total,
  totalCups,
  onUpdateQuantity,
  onClearCart,
  onCheckout,
  onCloseDrawer,
}) => {
  return (
    <div className="h-full flex flex-col justify-between bg-[#141311] text-[#F4F1EA]">
      {/* Tray Header */}
      <div className="px-5 py-4 border-b border-[#24211D] flex items-center justify-between gap-3 flex-shrink-0">
        <div>
          <h2 className="font-display text-lg font-bold tracking-[-0.01em] text-[#F4F1EA]">
            Your Order
          </h2>
          <p className="text-xs text-[#A8A296] mt-0.5">
            {orderType === 'DINE IN' ? 'Dine-In Service' : 'Take-Out Service'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-[#221E17] border border-[#C9A86A]/40 font-mono text-xs font-semibold text-[#E7CFA0] tabular-nums">
            {totalCups} {totalCups === 1 ? 'cup' : 'cups'}
          </span>

          {cart.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="px-2.5 py-1 rounded-lg text-xs font-medium text-[#A8A296] hover:text-[#F4F1EA] hover:bg-[#1F1D1A] transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}

          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close order tray"
              className="w-9 h-9 rounded-lg bg-[#1E1C19] border border-[#2F2B25] text-[#C7C0B3] hover:text-[#F4F1EA] inline-flex items-center justify-center cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {cart.length === 0 ? (
          <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center px-6 py-8">
            <div className="w-12 h-12 rounded-2xl bg-[#1C1A17] border border-[#2A2723] flex items-center justify-center text-[#C9A86A] mb-3.5">
              <TrayIcon className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-[#F4F1EA]">Your tray is empty</p>
            <p className="text-xs text-[#A8A296] mt-1.5 max-w-[26ch] leading-relaxed">
              Add a drink from the menu or customize ice, sweetness, and milk base.
            </p>
          </div>
        ) : (
          cart.map((item) => (
            <div
              key={item.cartId}
              className="p-3.5 rounded-xl bg-[#1A1815] border border-[#292621] space-y-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#2F2B25] flex-shrink-0">
                  <CoffeeImage src={item.coffee.imageUrl} alt={item.coffee.name} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-[#F4F1EA] leading-snug">
                      {item.coffee.name}
                    </h3>
                    <span className="font-mono text-xs font-semibold text-[#E7CFA0] tabular-nums flex-shrink-0">
                      ${(item.unitPrice * item.quantity).toFixed(2)}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#A8A296] mt-1 leading-snug">
                    {item.customization.size} &bull; {item.customization.ice}
                  </p>
                  <p className="text-[11px] text-[#8E887D] leading-snug">
                    {item.customization.sweetness} &bull; {item.customization.milk}
                  </p>

                  {item.customization.addOns.length > 0 && (
                    <p className="text-[11px] text-[#D2B274] mt-1">
                      + {item.customization.addOns.map((a) => a.label).join(', ')}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-[#26231F]">
                <div className="inline-flex items-center gap-1.5 bg-[#141311] border border-[#2A2723] rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.cartId, -1)}
                    aria-label={`Decrease quantity of ${item.coffee.name}`}
                    className="w-8 h-8 rounded-md text-[#C7C0B3] hover:text-[#F4F1EA] hover:bg-[#24211D] inline-flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <MinusIcon className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.cartId, 1)}
                    aria-label={`Increase quantity of ${item.coffee.name}`}
                    className="w-8 h-8 rounded-md text-[#C7C0B3] hover:text-[#F4F1EA] hover:bg-[#24211D] inline-flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <PlusIcon className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onUpdateQuantity(item.cartId, -item.quantity)}
                  aria-label={`Remove ${item.coffee.name} from order`}
                  className="w-8 h-8 rounded-lg text-[#8E887D] hover:text-[#E7CFA0] hover:bg-[#24211D] inline-flex items-center justify-center cursor-pointer transition-colors"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Totals & Checkout */}
      <div className="p-5 bg-[#12110F] border-t border-[#24211D] space-y-4 flex-shrink-0">
        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between text-[#A8A296]">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-[#A8A296]">
            <span>Tax (8.5%)</span>
            <span className="font-mono tabular-nums">${tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-baseline text-base font-bold text-[#F4F1EA] pt-2.5 border-t border-[#24211D]">
            <span>Total</span>
            <span className="font-mono text-lg text-[#E7CFA0] tabular-nums">
              ${total.toFixed(2)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onCheckout}
          disabled={cart.length === 0}
          className={`w-full min-h-[48px] rounded-xl text-sm font-bold tracking-[0.03em] transition-colors ${
            cart.length === 0
              ? 'bg-[#22201C] text-[#847E74] border border-[#2B2823] cursor-not-allowed'
              : 'btn-gold cursor-pointer'
          }`}
        >
          Checkout &amp; Pay
        </button>
      </div>
    </div>
  );
};
