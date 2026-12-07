import React, { useMemo, useState } from 'react';
import type { KioskOrder, OrderStatus } from '../types/kiosk';
import { BrandLogo } from './BrandLogo';
import { MinusIcon } from './Icons';
import { formatCurrency } from '../lib/currency';

interface BaristaDashboardProps {
  orders: KioskOrder[];
  onUpdateOrderStatus: (orderNumber: string, status: OrderStatus) => Promise<void>;
  onSignOut: () => void;
}

type Page = 'current' | 'completed';
type CompletedFilter = 'today' | 'all';

const localDateKey = (timestamp: number) => new Date(timestamp).toLocaleDateString('en-CA');
const formatTime = (timestamp: number) =>
  new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(timestamp);
const formatDateTime = (timestamp: number) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(timestamp);
const itemCount = (order: KioskOrder) => order.items.reduce((sum, item) => sum + item.quantity, 0);

const nextStatus: Record<OrderStatus, OrderStatus> = {
  new: 'preparing',
  preparing: 'ready',
  ready: 'completed',
  completed: 'completed',
};

const statusAction: Record<OrderStatus, string> = {
  new: 'Start preparing',
  preparing: 'Mark order ready',
  ready: 'Complete order',
  completed: 'Order completed',
};

export const BaristaDashboard: React.FC<BaristaDashboardProps> = ({
  orders,
  onUpdateOrderStatus,
  onSignOut,
}) => {
  const [page, setPage] = useState<Page>('current');
  const [completedFilter, setCompletedFilter] = useState<CompletedFilter>('today');
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState('');
  const today = localDateKey(Date.now());

  const completedOrders = useMemo(
    () => orders
      .filter((order) => order.status === 'completed')
      .sort((a, b) => b.createdAt - a.createdAt),
    [orders]
  );
  const visibleCompletedOrders = useMemo(
    () => completedFilter === 'today'
      ? completedOrders.filter((order) => localDateKey(order.createdAt) === today)
      : completedOrders,
    [completedFilter, completedOrders, today]
  );
  const currentOrder = useMemo(
    () => orders
      .filter((order) => localDateKey(order.createdAt) === today && order.status !== 'completed')
      .sort((a, b) => b.createdAt - a.createdAt)[0],
    [orders, today]
  );

  const updateStatus = async (order: KioskOrder) => {
    if (isUpdating || order.status === 'completed') return;
    setIsUpdating(true);
    setActionError('');
    try {
      await onUpdateOrderStatus(order.orderNumber, nextStatus[order.status]);
    } catch {
      setActionError('Could not update this order. Check the connection and try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#11100E] text-[#F4F1EA]">
      <header className="flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-[#302A24] bg-[#171411] px-3 py-2 sm:min-h-[72px] sm:px-8">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <BrandLogo size="sm" compactMobile />
          <span className="hidden h-7 border-l border-[#393129] sm:block" aria-hidden="true" />
          <div className="hidden min-w-0 sm:block">
            <p className="text-sm font-semibold text-[#F4F1EA]">Barista workspace</p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-[#B8AB9B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#73B58B]" aria-hidden="true" />Live order updates
            </p>
          </div>
        </div>
        <button type="button" onClick={onSignOut} className="btn-secondary inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg px-3 text-xs font-semibold sm:px-4 sm:text-sm">
          Sign out
        </button>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex min-h-full w-full flex-col px-4 py-4 sm:px-8 sm:py-6 lg:px-10">
          <div className="mb-4 flex shrink-0 flex-col gap-4 border-b border-[#302A24] pb-4 sm:mb-6 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:pb-5">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-[-0.025em] sm:text-3xl">
                {page === 'current' ? 'Current order' : 'Completed orders'}
              </h1>
              <p className="mt-1.5 text-sm leading-5 text-[#B8AB9B]">
                {page === 'current' ? 'Prepare the latest order and update its status as you go.' : 'Review past orders or filter to today.'}
              </p>
            </div>

            <nav className="grid w-full grid-cols-2 rounded-xl border border-[#393129] bg-[#171411] p-1 sm:w-auto" aria-label="Order views">
              <button type="button" onClick={() => setPage('current')} aria-current={page === 'current' ? 'page' : undefined} className={`min-h-11 rounded-lg px-3 text-sm font-semibold transition-colors sm:px-4 ${page === 'current' ? 'bg-[#E2C185] text-[#17120E]' : 'text-[#C8BCAE] hover:text-[#F7F1E7]'}`}>
                Current order
              </button>
              <button type="button" onClick={() => setPage('completed')} aria-current={page === 'completed' ? 'page' : undefined} className={`min-h-11 rounded-lg px-3 text-sm font-semibold transition-colors sm:px-4 ${page === 'completed' ? 'bg-[#E2C185] text-[#17120E]' : 'text-[#C8BCAE] hover:text-[#F7F1E7]'}`}>
                Completed <span className="ml-1 tabular-nums">{completedOrders.length}</span>
              </button>
            </nav>
          </div>

          {page === 'completed' ? (
            <section aria-label="Completed orders" className="flex-1">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#B8AB9B]" aria-live="polite">
                  {visibleCompletedOrders.length} {visibleCompletedOrders.length === 1 ? 'order' : 'orders'}
                </p>
                <div className="inline-flex rounded-lg border border-[#393129] bg-[#171411] p-1" aria-label="Filter completed orders">
                  <button type="button" onClick={() => setCompletedFilter('today')} aria-pressed={completedFilter === 'today'} className={`min-h-9 rounded-md px-3 text-xs font-semibold transition-colors ${completedFilter === 'today' ? 'bg-[#30251B] text-[#F0D9AA]' : 'text-[#B8AB9B] hover:text-[#F7F1E7]'}`}>Today</button>
                  <button type="button" onClick={() => setCompletedFilter('all')} aria-pressed={completedFilter === 'all'} className={`min-h-9 rounded-md px-3 text-xs font-semibold transition-colors ${completedFilter === 'all' ? 'bg-[#30251B] text-[#F0D9AA]' : 'text-[#B8AB9B] hover:text-[#F7F1E7]'}`}>All dates</button>
                </div>
              </div>

              {visibleCompletedOrders.length ? (
                <div className="divide-y divide-[#302A24] border-y border-[#302A24]">
                  {visibleCompletedOrders.map((order) => (
                    <article key={order.orderNumber} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 sm:py-5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <h2 className="font-semibold text-[#F4F1EA]">Order #{order.orderNumber}</h2>
                          <span className="text-xs text-[#A8A296]">{formatDateTime(order.createdAt)}</span>
                        </div>
                        <p className="mt-1.5 truncate text-sm text-[#C8BCAE]">
                          {order.items.map((item) => `${item.quantity} × ${item.coffee.name}`).join(', ')}
                        </p>
                        <p className="mt-1 text-xs text-[#A8A296]">{itemCount(order)} {itemCount(order) === 1 ? 'item' : 'items'} · {order.orderType === 'DINE IN' ? 'Dine in' : 'Take out'}</p>
                      </div>
                      <strong className="shrink-0 font-mono text-sm tabular-nums text-[#E7CFA0]">{formatCurrency(order.total)}</strong>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#393129] bg-[#171411] text-[#D4B475]" aria-hidden="true"><MinusIcon className="h-5 w-5" /></div>
                  <h2 className="text-base font-semibold">{completedFilter === 'today' ? 'No completed orders today' : 'No completed orders yet'}</h2>
                  <p className="mt-1.5 max-w-sm text-sm leading-5 text-[#A8A296]">Completed kiosk orders will appear here.</p>
                </div>
              )}
            </section>
          ) : currentOrder ? (
            <article className="flex min-h-[min(560px,calc(100dvh-190px))] w-full flex-1 flex-col overflow-hidden rounded-2xl border border-[#393129] bg-[#191613] p-4 sm:min-h-[min(600px,calc(100dvh-210px))] sm:p-6 lg:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#B8AB9B]">Order number</p>
                  <h2 className="mt-1 font-display text-3xl font-bold tracking-[-0.02em] text-[#F4F1EA] sm:text-4xl">#{currentOrder.orderNumber}</h2>
                  <p className="mt-2 text-sm text-[#B8AB9B]">Placed at {formatTime(currentOrder.createdAt)} <span className="mx-1 text-[#665B4E]">·</span> {currentOrder.orderType === 'DINE IN' ? 'Dine in' : 'Take out'}</p>
                </div>
                <span className="inline-flex min-h-8 items-center rounded-full border border-[#6B5739] bg-[#241C14] px-3 text-xs font-semibold capitalize text-[#E7CFA0]">{currentOrder.status}</span>
              </div>

              <div className="mt-5 min-h-0 flex-1 overflow-y-auto border-y border-[#302A24]">
                <div className="mx-auto w-full max-w-5xl divide-y divide-[#302A24]">
                {currentOrder.items.map((item) => (
                  <div key={item.cartId} className="flex items-start justify-between gap-4 py-4 sm:py-5">
                    <div className="flex min-w-0 gap-3 sm:gap-4">
                      <span className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-lg bg-[#2A2118] px-2 text-sm font-bold tabular-nums text-[#E7CFA0]">{item.quantity}×</span>
                      <div className="min-w-0">
                        <h3 className="break-words text-base font-semibold text-[#F4F1EA]">{item.coffee.name}</h3>
                        <p className="mt-1.5 text-sm leading-5 text-[#B8AB9B]">
                          {item.customization.size} · {item.customization.ice} · {item.customization.sweetness} · {item.customization.milk}
                        </p>
                        {item.customization.addOns.length > 0 && <p className="mt-1 text-sm leading-5 text-[#D4B475]">Add-ons: {item.customization.addOns.map((addOn) => addOn.label).join(', ')}</p>}
                      </div>
                    </div>
                    <span className="shrink-0 pt-1 text-sm font-semibold tabular-nums text-[#E7CFA0]">{formatCurrency(item.unitPrice * item.quantity)}</span>
                  </div>
                ))}
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-4 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs text-[#A8A296]">{itemCount(currentOrder)} {itemCount(currentOrder) === 1 ? 'item' : 'items'}</p>
                  <p className="mt-0.5 text-lg font-semibold tabular-nums text-[#F4F1EA]">Total <span className="ml-2 text-[#E7CFA0]">{formatCurrency(currentOrder.total)}</span></p>
                </div>
                <button type="button" onClick={() => void updateStatus(currentOrder)} disabled={isUpdating} aria-busy={isUpdating} className="btn-gold inline-flex min-h-12 w-full items-center justify-center rounded-xl px-6 text-sm font-bold disabled:cursor-wait disabled:opacity-60 sm:w-auto">
                  {isUpdating ? 'Updating order…' : statusAction[currentOrder.status]}
                </button>
              </div>
              {actionError && <p role="alert" className="mt-4 shrink-0 rounded-lg border border-[#6A3930] bg-[#281714] px-3 py-2 text-sm leading-5 text-[#F0B4A5]">{actionError}</p>}
            </article>
          ) : (
            <section className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center" aria-live="polite">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#393129] bg-[#171411] text-[#D4B475]" aria-hidden="true"><MinusIcon className="h-5 w-5" /></div>
              <h2 className="text-lg font-semibold text-[#F4F1EA]">You’re all caught up</h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-[#B8AB9B]">There are no active orders right now. New kiosk orders will appear here automatically.</p>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};
