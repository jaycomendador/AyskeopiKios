import React from 'react';
import { CartItem, OrderType } from '../types/kiosk';
import { CoffeeImage } from './CoffeeImage';
import { CloseIcon, MinusIcon, PlusIcon, TrashIcon, TrayIcon } from './Icons';
import { formatCurrency } from '../lib/currency';

interface OrderTrayProps {
  orderType: OrderType;
  cart: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  totalCups: number;
  onUpdateQuantity: (cartId: string, delta: number) => void;
  onEditItem: (item: CartItem) => void;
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
  onEditItem,
  onClearCart,
  onCheckout,
  onCloseDrawer,
}) => {
  return (
    <div className="h-full flex flex-col justify-between bg-[#17120E] text-[#F7F1E7]">
      {/* Tray Header */}
      <div className="px-5 py-4 border-b border-[#2B221B] flex items-center justify-between gap-3 flex-shrink-0">
        <div>
          <h2 className="font-serifDisplay text-2xl leading-none text-[#F7F1E7]">
            Your Order
          </h2>
          <p className="text-xs text-[#C8BCAE] mt-1">
            {orderType === 'DINE IN' ? 'Dine-In Tray' : 'Take-Out Carrier'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-[#241C16] border border-[#E2C185]/35 font-mono text-xs font-semibold text-[#F0D9AA] tabular-nums">
            {totalCups} {totalCups === 1 ? 'cup' : 'cups'}
          </span>

          {cart.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="px-2.5 py-1 rounded-full text-xs font-medium text-[#C8BCAE] hover:text-[#F7F1E7] hover:bg-[#231B16] transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}

          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close order tray"
              className="w-9 h-9 rounded-full bg-[#231B16] border border-[#362B22] text-[#C8BCAE] hover:text-[#F7F1E7] inline-flex items-center justify-center cursor-pointer"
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
            <div className="w-12 h-12 rounded-2xl bg-[#211A15] border border-[#322820] flex items-center justify-center text-[#E2C185] mb-3.5">
              <TrayIcon className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-[#F7F1E7]">Your tray is empty</p>
            <p className="text-xs text-[#C8BCAE] mt-1.5 max-w-[26ch] leading-relaxed">
              Tap Quick Add for a standard 12oz pour, or tap any drink to customize size and milk.
            </p>
          </div>
        ) : (
          cart.map((item) => (
            <div
              key={item.cartId}
              className="p-3.5 rounded-2xl bg-[#1E1813] border border-[#2F261F] space-y-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#342A22] flex-shrink-0">
                  <CoffeeImage src={item.coffee.imageUrl} alt={item.coffee.name} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs sm:text-sm font-bold text-[#F7F1E7] leading-snug">
                      {item.coffee.name}
                    </h3>
                    <span className="font-mono text-xs font-semibold text-[#E2C185] tabular-nums flex-shrink-0">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#C8BCAE] mt-1 leading-snug">
                    {item.customization.size} &bull; {item.customization.ice}
                  </p>
                  <p className="text-[11px] text-[#A89C8E] leading-snug">
                    {item.customization.sweetness} &bull; {item.customization.milk}
                  </p>

                  {item.customization.addOns.length > 0 && (
                    <p className="text-[11px] text-[#E2C185] mt-1">
                      + {item.customization.addOns.map((a) => a.label).join(', ')}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-[#2B221B]">
                <div className="inline-flex items-center gap-1 bg-[#16110E] border border-[#2F261F] rounded-full p-0.5">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.cartId, -1)}
                    aria-label={`Decrease quantity of ${item.coffee.name}`}
                    className="w-8 h-8 rounded-full text-[#C8BCAE] hover:text-[#F7F1E7] hover:bg-[#261E18] inline-flex items-center justify-center cursor-pointer transition-colors"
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
                    className="w-8 h-8 rounded-full text-[#C8BCAE] hover:text-[#F7F1E7] hover:bg-[#261E18] inline-flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <PlusIcon className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEditItem(item)}
                    className="px-2.5 py-1.5 rounded-full text-[11px] font-semibold text-[#E2C185] hover:bg-[#261E18] cursor-pointer transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.cartId, -item.quantity)}
                    aria-label={`Remove ${item.coffee.name} from order`}
                    className="w-8 h-8 rounded-full text-[#A89C8E] hover:text-[#F7F1E7] hover:bg-[#261E18] inline-flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Totals & Checkout */}
      <div className="p-5 bg-[#14100D] border-t border-[#2B221B] space-y-4 flex-shrink-0">
        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between text-[#C8BCAE]">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#C8BCAE]">
            <span>Tax (8.5%)</span>
            <span className="font-mono tabular-nums">{formatCurrency(tax)}</span>
          </div>
          <div className="flex justify-between items-baseline text-base font-bold text-[#F7F1E7] pt-2.5 border-t border-[#2B221B]">
            <span>Total</span>
            <span className="font-mono text-lg text-[#E2C185] tabular-nums">
              {formatCurrency(total)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onCheckout}
          disabled={cart.length === 0}
          className={`w-full min-h-[48px] rounded-full text-sm font-bold tracking-[0.02em] transition-colors ${
            cart.length === 0
              ? 'bg-[#231B16] text-[#8E8174] border border-[#322820] cursor-not-allowed'
              : 'btn-gold cursor-pointer'
          }`}
        >
          Checkout &amp; Pay
        </button>
      </div>
    </div>
  );
};
