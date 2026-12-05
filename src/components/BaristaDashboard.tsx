import React, { useMemo, useState } from 'react';
import { KioskOrder, OrderStatus } from '../types/kiosk';
import { BrandLogo } from './BrandLogo';
import { ArrowLeftIcon, CheckIcon, MinusIcon } from './Icons';

type OrderFilter = 'active' | OrderStatus;

interface BaristaDashboardProps {
  orders: KioskOrder[];
  onUpdateOrderStatus: (orderNumber: string, status: OrderStatus) => void;
  onBackToKiosk: () => void;
}

const FILTERS: { id: OrderFilter; label: string }[] = [
  { id: 'active', label: 'Active Queue' },
  { id: 'new', label: 'New' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'ready', label: 'Ready' },
  { id: 'completed', label: 'Completed' },
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'New Order',
  preparing: 'Preparing',
  ready: 'Ready for Pickup',
  completed: 'Completed',
};

const NEXT_STATUS: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  new: { status: 'preparing', label: 'Start Preparing' },
  preparing: { status: 'ready', label: 'Mark Ready' },
  ready: { status: 'completed', label: 'Complete Order' },
};

const formatTime = (timestamp: number) =>
  new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(timestamp);

export const BaristaDashboard: React.FC<BaristaDashboardProps> = ({
  orders,
  onUpdateOrderStatus,
  onBackToKiosk,
}) => {
  const [filter, setFilter] = useState<OrderFilter>('active');

  const counts = useMemo(
    () => ({
      active: orders.filter((order) => order.status !== 'completed').length,
      new: orders.filter((order) => order.status === 'new').length,
      preparing: orders.filter((order) => order.status === 'preparing').length,
      ready: orders.filter((order) => order.status === 'ready').length,
      completed: orders.filter((order) => order.status === 'completed').length,
    }),
    [orders]
  );

  const visibleOrders = useMemo(
    () =>
      orders
        .filter((order) =>
          filter === 'active' ? order.status !== 'completed' : order.status === filter
        )
        .sort((a, b) => a.createdAt - b.createdAt),
    [orders, filter]
  );

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] flex flex-col bg-[#11100E] text-[#F4F1EA] select-none">
      {/* Header */}
      <header className="h-16 sm:h-[72px] px-4 sm:px-8 border-b border-[#24211D] bg-[#141311] flex items-center justify-between gap-4 flex-shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <BrandLogo size="sm" />
          <span className="hidden sm:block h-6 border-l border-[#2B2722]" aria-hidden="true" />
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[#E7CFA0]">Barista Queue</p>
            <p className="text-xs text-[#A8A296]">Live preparation tickets</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToKiosk}
          className="btn-secondary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer min-h-[40px]"
        >
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          <span>Back to Kiosk</span>
        </button>
      </header>

      {/* Queue Workspace */}
      <main className="flex-1 min-h-0 flex flex-col px-4 py-6 sm:px-8 sm:py-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em]">
              Orders
            </h1>
            <p className="mt-1 text-sm text-[#A8A296]">
              Advance each ticket through preparation and counter pickup.
            </p>
          </div>

          <div className="text-right flex-shrink-0">
            <p className="font-display text-3xl font-bold tabular-nums text-[#E7CFA0] leading-none">
              {counts.active}
            </p>
            <p className="text-xs text-[#A8A296] mt-1">Active now</p>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div
          className="flex gap-2 overflow-x-auto pb-4 border-b border-[#24211D] flex-shrink-0"
          role="tablist"
          aria-label="Filter orders"
        >
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item.id)}
                className={`shrink-0 px-4 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 min-h-[40px] ${
                  active
                    ? 'bg-[#241F17] border-[#C9A86A]/70 text-[#F4F1EA]'
                    : 'bg-[#171614] border-[#2A2723] text-[#A8A296] hover:text-[#F4F1EA] hover:border-[#3A352D]'
                }`}
              >
                <span>{item.label}</span>
                <span className="font-mono text-[11px] text-[#D4B475] tabular-nums">
                  {counts[item.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Order Cards Grid */}
        <div className="flex-1 min-h-0 overflow-y-auto pt-5">
          {visibleOrders.length === 0 ? (
            <div className="min-h-[260px] h-full flex flex-col items-center justify-center text-center px-6">
              <div
                className="w-12 h-12 rounded-2xl bg-[#181613] border border-[#2A2723] flex items-center justify-center text-[#D4B475] mb-4"
                aria-hidden="true"
              >
                {filter === 'completed' ? (
                  <CheckIcon className="w-5 h-5" />
                ) : (
                  <MinusIcon className="w-5 h-5" />
                )}
              </div>
              <h2 className="text-base font-semibold text-[#F4F1EA]">
                {filter === 'completed' ? 'No completed orders yet' : 'The queue is clear'}
              </h2>
              <p className="mt-1.5 text-sm text-[#A8A296] max-w-[36ch]">
                New orders placed at the kiosk will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-4 content-start pb-6">
              {visibleOrders.map((order) => {
                const next = NEXT_STATUS[order.status];
                return (
                  <article
                    key={order.orderNumber}
                    className="kiosk-card rounded-2xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-2xl font-bold tracking-tight text-[#F4F1EA] tabular-nums">
                            #{order.orderNumber}
                          </p>
                          <p className="mt-1 text-xs text-[#A8A296]">
                            {formatTime(order.createdAt)}{' '}
                            <span className="mx-1.5 text-[#5B554B]">&bull;</span>
                            {order.orderType === 'DINE IN' ? 'Dine In' : 'Take Out'}
                          </p>
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                            order.status === 'new'
                              ? 'bg-[#241F17] border-[#C9A86A]/55 text-[#E7CFA0]'
                              : order.status === 'ready'
                              ? 'bg-[#19281F] border-[#365A43] text-[#A8D5B5]'
                              : order.status === 'completed'
                              ? 'bg-[#1C1B19] border-[#33302B] text-[#A8A296]'
                              : 'bg-[#1C222A] border-[#3B4B5E] text-[#B7C9DC]'
                          }`}
                        >
                          {STATUS_LABELS[order.status]}
                        </span>
                      </div>

                      <div className="mt-4 divide-y divide-[#24211D] border-y border-[#24211D]">
                        {order.items.map((item) => (
                          <div
                            key={item.cartId}
                            className="py-3 flex items-start justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#F4F1EA]">
                                <span className="font-mono text-[#D4B475] tabular-nums mr-1.5">
                                  {item.quantity}&times;
                                </span>
                                {item.coffee.name}
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-[#A8A296]">
                                {item.customization.size} &bull; {item.customization.ice} &bull;{' '}
                                {item.customization.sweetness} &bull; {item.customization.milk}
                                {item.customization.addOns.length > 0 &&
                                  ` • ${item.customization.addOns.map((addOn) => addOn.label).join(', ')}`}
                              </p>
                            </div>
                            <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[#E7CFA0]">
                              ${(item.unitPrice * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-4">
                      <span className="text-xs font-medium text-[#A8A296] tabular-nums">
                        {order.items.reduce((sum, item) => sum + item.quantity, 0)}{' '}
                        {order.items.reduce((sum, item) => sum + item.quantity, 0) === 1
                          ? 'item'
                          : 'items'}{' '}
                        &bull;{' '}
                        <span className="font-mono font-semibold text-[#E7CFA0]">
                          ${order.total.toFixed(2)}
                        </span>
                      </span>

                      {next && (
                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.orderNumber, next.status)}
                          className="btn-gold px-4 py-2 rounded-xl text-xs font-bold cursor-pointer min-h-[38px]"
                        >
                          {next.label}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
