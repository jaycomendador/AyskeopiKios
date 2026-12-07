import React, { useMemo, useState } from 'react';
import type { CoffeeCategory, CoffeeItem, KioskOrder, OrderStatus } from '../types/kiosk';
import { BrandLogo } from './BrandLogo';
import { formatCurrency } from '../lib/currency';

type Page = 'analytics' | 'menu' | 'cash' | 'orders';
type IconName = 'analytics' | 'menu' | 'cash' | 'orders' | 'store' | 'search' | 'arrow' | 'plus';
type OrderStatusFilter = 'all' | OrderStatus;

interface AdminDashboardProps {
  orders: KioskOrder[];
  coffees: CoffeeItem[];
  onSaveCoffee: (coffee: CoffeeItem) => Promise<void>;
  onDeleteCoffee: (id: string) => Promise<void>;
  onSignOut: () => void;
}

const pageItems: { id: Page; label: string; icon: IconName }[] = [
  { id: 'analytics', label: 'Analytics', icon: 'analytics' },
  { id: 'menu', label: 'Coffee menu', icon: 'menu' },
  { id: 'cash', label: 'Cash record', icon: 'cash' },
  { id: 'orders', label: 'Order history', icon: 'orders' },
];

const todayKey = (time: number) => {
  const date = new Date(time);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const orderItemCount = (order: KioskOrder) =>
  order.items.reduce((quantity, item) => quantity + item.quantity, 0);

const formatItemCount = (count: number) => `${count} ${count === 1 ? 'item' : 'items'}`;
const formatOrderCount = (count: number) => `${count} ${count === 1 ? 'order' : 'orders'}`;

const formatDate = (time: number, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(undefined, options).format(time);

const fieldClass =
  'min-h-11 rounded-lg border border-[#42362B] bg-[#17120E] px-3 text-sm text-[#F7F1E7] outline-none transition-colors placeholder:text-[#928577] focus:border-[#D4B475]';

const statusClass: Record<OrderStatus, string> = {
  new: 'border-[#6B5739] bg-[#241C14] text-[#E7CFA0]',
  preparing: 'border-[#62523A] bg-[#211D16] text-[#D8C79E]',
  ready: 'border-[#385A49] bg-[#17241D] text-[#A6D0B3]',
  completed: 'border-[#42362B] bg-[#201B16] text-[#C8BCAE]',
};

const Icon: React.FC<{ name: IconName; className?: string }> = ({ name, className = 'h-4 w-4' }) => {
  const paths: Record<IconName, React.ReactNode> = {
    analytics: <><path d="M4 20V10M10 20V4M16 20v-7M22 20V7" /><path d="M2 20h21" /></>,
    menu: <><path d="M4 5h16M4 12h16M4 19h16" /><circle cx="7" cy="5" r="1" /><circle cx="7" cy="12" r="1" /><circle cx="7" cy="19" r="1" /></>,
    cash: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9h18M7 15h3" /><circle cx="15.5" cy="14" r="2" /></>,
    orders: <><path d="M7 3h10l4 4v14H3V3h4zM7 3v5h10V3M7 13h10M7 17h7" /></>,
    store: <><path d="M3 10h18l-2 11H5L3 10zM2 10l2-7h16l2 7M8 10v11M16 10v11" /></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name]}
    </svg>
  );
};

const StatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => (
  <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${statusClass[status]}`}>
    {status}
  </span>
);

const EmptyState: React.FC<{ title: string; description: string }> = ({ title, description }) => (
  <div className="flex min-h-48 flex-col items-center justify-center px-6 py-10 text-center">
    <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#42362B] bg-[#211A14] text-[#D4B475]">
      <Icon name="store" className="h-5 w-5" />
    </span>
    <h3 className="text-sm font-semibold text-[#F7F1E7]">{title}</h3>
    <p className="mt-1.5 max-w-sm text-sm leading-6 text-[#C8BCAE]">{description}</p>
  </div>
);

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  orders,
  coffees,
  onSaveCoffee,
  onDeleteCoffee,
  onSignOut,
}) => {
  const [page, setPage] = useState<Page>('analytics');
  const [editing, setEditing] = useState<CoffeeItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [cashDate, setCashDate] = useState(todayKey(Date.now()));
  const [menuQuery, setMenuQuery] = useState('');
  const [orderQuery, setOrderQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>('all');

  const today = todayKey(Date.now());
  const todayOrders = useMemo(
    () => orders.filter((order) => todayKey(order.createdAt) === today),
    [orders, today]
  );
  const cashOrders = useMemo(
    () => orders
      .filter((order) => todayKey(order.createdAt) === cashDate)
      .sort((a, b) => b.createdAt - a.createdAt),
    [orders, cashDate]
  );
  const dailySales = useMemo(() => {
    const dates = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));
      const key = todayKey(date.getTime());
      const dayOrders = orders.filter((order) => todayKey(order.createdAt) === key);
      return {
        key,
        label: formatDate(date.getTime(), { weekday: 'short' }),
        sales: dayOrders.reduce((total, order) => total + order.total, 0),
        count: dayOrders.length,
      };
    });
    return dates;
  }, [orders]);
  const weekSales = dailySales.reduce((total, day) => total + day.sales, 0);
  const maxDailySales = Math.max(...dailySales.map((day) => day.sales), 1);
  const maxDailyOrders = Math.max(...dailySales.map((day) => day.count), 1);
  const salesLine = dailySales.map((day, index) => {
    const x = 24 + index * 52;
    const y = 132 - (day.sales / maxDailySales) * 100;
    return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');
  const completedToday = todayOrders.filter((order) => order.status === 'completed').length;
  const todaySales = todayOrders.reduce((sum, order) => sum + order.total, 0);
  const averageTicket = todayOrders.length ? todaySales / todayOrders.length : 0;
  const activeOrders = orders.filter((order) => order.status !== 'completed').length;

  const bestSellers = useMemo(() => {
    const counts = new Map<string, { quantity: number }>();
    todayOrders.forEach((order) => order.items.forEach((item) => {
      const current = counts.get(item.coffee.name) ?? { quantity: 0 };
      counts.set(item.coffee.name, {
        quantity: current.quantity + item.quantity,
      });
    }));
    return [...counts.entries()]
      .map(([name, values]) => ({ name, ...values }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 4);
  }, [todayOrders]);

  const recentOrders = useMemo(
    () => [...orders].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5),
    [orders]
  );
  const visibleCoffees = useMemo(() => {
    const query = menuQuery.trim().toLocaleLowerCase();
    return coffees.filter((coffee) =>
      `${coffee.name} ${coffee.categoryLabel} ${coffee.notes}`.toLocaleLowerCase().includes(query)
    );
  }, [coffees, menuQuery]);
  const visibleOrders = useMemo(() => {
    const query = orderQuery.trim().toLocaleLowerCase();
    return [...orders]
      .filter((order) => statusFilter === 'all' || order.status === statusFilter)
      .filter((order) =>
        !query || [
          order.orderNumber,
          order.orderType,
          ...order.items.map((item) => item.coffee.name),
        ].join(' ').toLocaleLowerCase().includes(query)
      )
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [orders, orderQuery, statusFilter]);

  const cashTotal = cashOrders.reduce((sum, order) => sum + order.total, 0);
  const averageOrder = cashOrders.length ? cashTotal / cashOrders.length : 0;
  const pageTitle = pageItems.find((item) => item.id === page)?.label ?? 'Overview';

  const changePage = (nextPage: Page) => {
    setPage(nextPage);
    setNotice('');
  };

  const saveCoffee = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    setNotice('');
    try {
      await onSaveCoffee(editing);
      setEditing(null);
      setNotice('Coffee menu saved.');
    } catch {
      setNotice('Could not save the menu. Check your connection and admin access.');
    } finally {
      setSaving(false);
    }
  };

  const removeCoffee = async (coffee: CoffeeItem) => {
    if (!window.confirm(`Remove ${coffee.name} from the kiosk menu?`)) return;
    setNotice('');
    try {
      await onDeleteCoffee(coffee.id);
      setNotice(`${coffee.name} removed from the menu.`);
    } catch {
      setNotice('Could not delete that coffee. Check your connection and admin access.');
    }
  };

  const addCoffee = () => setEditing({
    id: `coffee-${Date.now()}`,
    name: '',
    category: 'cold-brew',
    categoryLabel: 'Cold Brew',
    price: 0,
    calories: 0,
    notes: '',
    description: '',
    imageUrl: '',
  });

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#14100D] text-[#F7F1E7]">
      <header className="z-10 flex min-h-[68px] flex-shrink-0 items-center justify-between gap-4 border-b border-[#33291F] bg-[#17120E] px-4 sm:px-7">
        <div className="flex min-w-0 items-center gap-4">
          <BrandLogo size="sm" />
          <span className="hidden h-8 border-l border-[#42362B] sm:block" />
          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-sm font-semibold">Administrator</p>
            <p className="text-xs text-[#C8BCAE]">Cafe operations</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={onSignOut} className="btn-secondary min-h-10 rounded-lg px-3 text-xs font-semibold sm:px-4">
            Sign out
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        <nav aria-label="Admin pages" className="grid flex-shrink-0 grid-cols-2 gap-1 border-b border-[#33291F] bg-[#17120E] p-2 sm:flex sm:w-56 sm:flex-col sm:gap-1 sm:border-b-0 sm:border-r sm:p-4">
          <p className="hidden px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#928577] sm:block">Workspace</p>
          {pageItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => changePage(item.id)}
              aria-current={page === item.id ? 'page' : undefined}
              className={`flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                page === item.id
                  ? 'bg-[#30251B] text-[#F0D9AA]'
                  : 'text-[#C8BCAE] hover:bg-[#211A14] hover:text-[#F7F1E7]'
              }`}
            >
              <Icon name={item.icon} className="h-[17px] w-[17px] shrink-0" />
              {item.label}
              {item.id === 'orders' && activeOrders > 0 && (
                <span className="ml-auto rounded-full bg-[#45331D] px-2 py-0.5 text-[10px] tabular-nums text-[#E7CFA0]">
                  {activeOrders}
                </span>
              )}
            </button>
          ))}
          <div className="mt-auto hidden border-t border-[#33291F] px-3 pt-4 text-xs leading-5 text-[#928577] sm:block">
            Menu and order totals are based on kiosk records.
          </div>
        </nav>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-[-0.025em] sm:text-[28px]">{pageTitle}</h1>
                <p className="mt-1.5 text-sm text-[#C8BCAE]">
                  {page === 'analytics'
                    ? formatDate(Date.now(), { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
                    : page === 'menu'
                      ? 'Manage the drinks shown on your kiosk.'
                      : page === 'cash'
                        ? 'Review confirmed kiosk sales by day.'
                        : 'Search and review every kiosk order.'}
                </p>
              </div>
              {page === 'menu' && (
                <button type="button" onClick={addCoffee} className="btn-gold inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-bold">
                  <Icon name="plus" className="h-4 w-4" />
                  Add coffee
                </button>
              )}
              {page === 'analytics' && (
                <span className="inline-flex min-h-10 items-center rounded-lg border border-[#42362B] bg-[#1B1511] px-3 text-xs font-semibold text-[#D8C8B6]">
                  Last 7 days
                </span>
              )}
            </div>

            {notice && (
              <p role="status" className="mb-5 rounded-lg border border-[#6B5739] bg-[#241C14] px-4 py-3 text-sm text-[#E7CFA0]">
                {notice}
              </p>
            )}

            {page === 'analytics' && (
              <div className="space-y-6">
                <section aria-label="Today's key figures" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  {[
                    { label: 'Sales today', value: formatCurrency(todaySales), detail: `${formatOrderCount(todayOrders.length)} captured` },
                    { label: 'Orders today', value: String(todayOrders.length), detail: `${completedToday} completed` },
                    { label: 'Completed today', value: String(completedToday), detail: 'Orders fulfilled today' },
                    { label: 'Average ticket', value: formatCurrency(averageTicket), detail: 'Sales per order today' },
                  ].map((stat, index) => (
                    <div key={stat.label} className={`min-w-0 rounded-xl border p-4 sm:p-5 ${index === 0 ? 'border-[#6B5739] bg-[#241C14]' : 'border-[#33291F] bg-[#1B1511]'}`}>
                      <p className="text-xs font-medium text-[#C8BCAE]">{stat.label}</p>
                      <p className={`mt-2 truncate text-2xl font-semibold leading-tight tabular-nums sm:text-[26px] ${index === 0 ? 'text-[#E7CFA0]' : 'text-[#F7F1E7]'}`}>{stat.value}</p>
                      <p className="mt-2 truncate text-xs text-[#928577]">{stat.detail}</p>
                    </div>
                  ))}
                </section>

                <section className="grid gap-4 xl:grid-cols-2" aria-label="Sales and order trends">
                  <article className="min-w-0 rounded-xl border border-[#33291F] bg-[#19140F] p-4 sm:p-5">
                    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <h2 className="text-base font-semibold">Sales over time</h2>
                        <p className="mt-1 text-xs text-[#C8BCAE]">Daily revenue for the last seven days</p>
                      </div>
                      <p className="text-sm font-semibold tabular-nums text-[#E7CFA0]">{formatCurrency(weekSales)} <span className="text-xs font-normal text-[#C8BCAE]">total</span></p>
                    </div>
                    <div role="img" aria-label={`Sales over the last seven days. ${dailySales.map((day) => `${day.label}: ${formatCurrency(day.sales)}`).join('; ')}.`}>
                      <svg viewBox="0 0 360 160" preserveAspectRatio="none" className="h-40 w-full overflow-visible">
                        {[28, 80, 132].map((y) => <line key={y} x1="24" x2="336" y1={y} y2={y} stroke="#3B3026" strokeWidth="1" strokeDasharray="3 5" />)}
                        <path d={salesLine} fill="none" stroke="#E7CFA0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                        {dailySales.map((day, index) => {
                          const x = 24 + index * 52;
                          const y = 132 - (day.sales / maxDailySales) * 100;
                          return <circle key={day.key} cx={x} cy={y} r="3.5" fill={day.key === today ? '#F5D798' : '#B77A44'} stroke="#19140F" strokeWidth="2"><title>{`${day.label}: ${formatCurrency(day.sales)}`}</title></circle>;
                        })}
                      </svg>
                      <div className="mt-2 grid grid-cols-7 gap-1 border-t border-[#3B3026] pt-2">
                        {dailySales.map((day) => <span key={day.key} className={`text-center text-[10px] ${day.key === today ? 'font-semibold text-[#E7CFA0]' : 'text-[#A99A8A]'}`}>{day.label}</span>)}
                      </div>
                    </div>
                  </article>

                  <article className="min-w-0 rounded-xl border border-[#33291F] bg-[#19140F] p-4 sm:p-5">
                    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <h2 className="text-base font-semibold">Orders per day</h2>
                        <p className="mt-1 text-xs text-[#C8BCAE]">Kiosk orders placed each day</p>
                      </div>
                      <p className="text-sm font-semibold tabular-nums text-[#E7CFA0]">{dailySales.reduce((sum, day) => sum + day.count, 0)} <span className="text-xs font-normal text-[#C8BCAE]">this week</span></p>
                    </div>
                    <div role="img" aria-label={`Orders per day for the last seven days. ${dailySales.map((day) => `${day.label}: ${formatOrderCount(day.count)}`).join('; ')}.`} className="grid h-40 grid-cols-7 items-end gap-2 border-b border-[#3B3026] sm:gap-3">
                      {dailySales.map((day) => (
                        <div key={day.key} className="flex h-full min-w-0 flex-col items-center justify-end gap-2">
                          <span className="text-[10px] tabular-nums text-[#C8BCAE]">{day.count}</span>
                          <div className="flex h-[112px] w-full items-end">
                            <div title={`${day.label}: ${formatOrderCount(day.count)}`} className={`w-full rounded-t-sm transition-[height] duration-300 ${day.key === today ? 'bg-[#E7A04B]' : 'bg-[#A94F27]'}`} style={{ height: `${day.count ? Math.max((day.count / maxDailyOrders) * 100, 5) : 0}%` }} />
                          </div>
                          <span className={`text-[10px] ${day.key === today ? 'font-semibold text-[#E7CFA0]' : 'text-[#A99A8A]'}`}>{day.label}</span>
                        </div>
                      ))}
                    </div>
                  </article>
                </section>

                <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
                  <div className="min-w-0">
                    <div className="mb-3 flex items-end justify-between gap-3">
                      <div>
                        <h2 className="text-base font-semibold">Popular today</h2>
                        <p className="mt-1 text-xs text-[#C8BCAE]">Ranked by drinks sold</p>
                      </div>
                      <button type="button" onClick={() => changePage('menu')} className="text-xs font-semibold text-[#E7CFA0] hover:text-[#F7F1E7]">Menu <Icon name="arrow" className="ml-1 inline h-3.5 w-3.5" /></button>
                    </div>
                    {bestSellers.length ? (
                      <div className="divide-y divide-[#33291F] border-y border-[#33291F]">
                        {bestSellers.map((drink, index) => (
                          <div key={drink.name} className="flex items-center justify-between gap-3 py-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#42362B] text-xs tabular-nums text-[#E7CFA0]">{index + 1}</span>
                              <span className="truncate text-sm font-medium">{drink.name}</span>
                            </div>
                            <span className="shrink-0 text-xs tabular-nums text-[#C8BCAE]">{drink.quantity} sold</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="border-y border-[#33291F]"><EmptyState title="No drinks sold yet" description="Once today's kiosk orders come in, best sellers will appear here." /></div>
                    )}
                  </div>
                  <div className="min-w-0 rounded-xl border border-[#33291F] bg-[#19140F] p-4 sm:p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-semibold">Recent orders</h2>
                        <p className="mt-1 text-xs text-[#C8BCAE]">Latest activity across the kiosk</p>
                      </div>
                      <button type="button" onClick={() => changePage('orders')} className="inline-flex items-center gap-1 text-xs font-semibold text-[#E7CFA0] hover:text-[#F7F1E7]">All orders <Icon name="arrow" className="h-3.5 w-3.5" /></button>
                    </div>
                    {recentOrders.length ? (
                      <div className="overflow-x-auto rounded-lg border border-[#33291F]">
                        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                          <thead className="bg-[#1B1511] text-xs text-[#C8BCAE]"><tr><th className="px-3 py-2.5 font-medium">Order</th><th className="px-3 py-2.5 font-medium">Placed</th><th className="px-3 py-2.5 font-medium">Items</th><th className="px-3 py-2.5 font-medium">Status</th><th className="px-3 py-2.5 text-right font-medium">Total</th></tr></thead>
                          <tbody className="divide-y divide-[#33291F]">
                            {recentOrders.map((order) => (
                              <tr key={order.orderNumber} className="bg-[#17120E]">
                                <td className="px-3 py-2.5 font-semibold">#{order.orderNumber}</td>
                                <td className="px-3 py-2.5 text-xs text-[#C8BCAE]">{formatDate(order.createdAt, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</td>
                                <td className="px-3 py-2.5 text-[#C8BCAE]">{formatItemCount(orderItemCount(order))}</td>
                                <td className="px-3 py-2.5"><StatusBadge status={order.status} /></td>
                                <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#E7CFA0]">{formatCurrency(order.total)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : <div className="rounded-lg border border-[#33291F]"><EmptyState title="No orders yet" description="Orders placed at the kiosk will be listed here as they arrive." /></div>}
                  </div>
                </section>

              </div>
            )}

            {page === 'menu' && (
              <section>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-[#C8BCAE]">{visibleCoffees.length} of {coffees.length} drinks</p>
                  <label className="relative block w-full sm:max-w-xs">
                    <span className="sr-only">Search coffee menu</span>
                    <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#928577]" />
                    <input type="search" value={menuQuery} onChange={(event) => setMenuQuery(event.target.value)} placeholder="Search drinks or categories" className={`${fieldClass} w-full pl-9`} />
                  </label>
                </div>
                {visibleCoffees.length ? (
                  <div className="overflow-x-auto rounded-xl border border-[#33291F]">
                    <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                      <thead className="bg-[#1B1511] text-xs text-[#C8BCAE]">
                        <tr><th className="px-4 py-3 font-medium">Drink</th><th className="px-4 py-3 font-medium">Category</th><th className="px-4 py-3 font-medium">Calories</th><th className="px-4 py-3 text-right font-medium">Price</th><th className="px-4 py-3 text-right font-medium">Actions</th></tr>
                      </thead>
                      <tbody className="divide-y divide-[#33291F]">
                        {visibleCoffees.map((coffee) => (
                          <tr key={coffee.id} className="bg-[#17120E] transition-colors hover:bg-[#1D1712]">
                            <td className="px-4 py-4">
                              <p className="font-semibold">{coffee.name}</p>
                              {coffee.notes && <p className="mt-1 max-w-xs truncate text-xs text-[#C8BCAE]">{coffee.notes}</p>}
                            </td>
                            <td className="px-4 py-4 text-[#C8BCAE]">{coffee.categoryLabel}</td>
                            <td className="px-4 py-4 tabular-nums text-[#C8BCAE]">{coffee.calories} kcal</td>
                            <td className="px-4 py-4 text-right font-mono tabular-nums text-[#E7CFA0]">{formatCurrency(coffee.price)}</td>
                            <td className="px-4 py-4">
                              <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setEditing({ ...coffee })} className="btn-secondary min-h-9 rounded-md px-3 text-xs font-semibold">Edit</button>
                                <button type="button" disabled={coffees.length < 2} onClick={() => void removeCoffee(coffee)} className="min-h-9 rounded-md border border-[#6A3930] px-3 text-xs font-semibold text-[#F0B4A5] transition-colors hover:bg-[#281714] disabled:cursor-not-allowed disabled:opacity-40">Remove</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#33291F]">
                    <EmptyState
                      title={coffees.length ? 'No drinks match your search' : 'Your menu is empty'}
                      description={coffees.length ? 'Try another drink name or category.' : 'Add a coffee to make it available on the kiosk.'}
                    />
                  </div>
                )}
              </section>
            )}

            {page === 'cash' && (
              <section>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold">Daily cash record</h2>
                    <p className="mt-1 text-sm text-[#C8BCAE]">Totals reflect orders placed on the selected date.</p>
                  </div>
                  <label className="flex items-center gap-3 text-sm font-medium text-[#C8BCAE]">
                    <span>Date</span>
                    <input type="date" value={cashDate} onChange={(event) => setCashDate(event.target.value || today)} className={fieldClass} />
                  </label>
                </div>

                <div className="mb-8 grid grid-cols-1 border-y border-[#3A2D22] sm:grid-cols-3">
                  <div className="py-4 sm:py-5 sm:pr-6">
                    <p className="text-xs font-medium text-[#C8BCAE]">Recorded sales</p>
                    <p className="mt-2 text-2xl font-semibold tabular-nums text-[#E7CFA0]">{formatCurrency(cashTotal)}</p>
                  </div>
                  <div className="border-t border-[#3A2D22] py-4 sm:border-l sm:border-t-0 sm:px-6 sm:py-5">
                    <p className="text-xs font-medium text-[#C8BCAE]">Orders</p>
                    <p className="mt-2 text-2xl font-semibold tabular-nums">{cashOrders.length}</p>
                  </div>
                  <div className="border-t border-[#3A2D22] py-4 sm:border-l sm:border-t-0 sm:pl-6 sm:py-5">
                    <p className="text-xs font-medium text-[#C8BCAE]">Average order</p>
                    <p className="mt-2 text-2xl font-semibold tabular-nums">{formatCurrency(averageOrder)}</p>
                  </div>
                </div>

                <div className="mb-4">
                  <h2 className="text-base font-semibold">Orders for {formatDate(new Date(`${cashDate}T12:00:00`).getTime(), { dateStyle: 'medium' })}</h2>
                  <p className="mt-1 text-xs text-[#C8BCAE]">Each entry links the recorded total to its kiosk order.</p>
                </div>
                {cashOrders.length ? (
                  <div className="overflow-x-auto rounded-xl border border-[#33291F]">
                    <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                      <thead className="bg-[#1B1511] text-xs text-[#C8BCAE]">
                        <tr><th className="px-4 py-3 font-medium">Order</th><th className="px-4 py-3 font-medium">Time</th><th className="px-4 py-3 font-medium">Order type</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 text-right font-medium">Amount</th></tr>
                      </thead>
                      <tbody className="divide-y divide-[#33291F]">
                        {cashOrders.map((order) => (
                          <tr key={order.orderNumber} className="bg-[#17120E]">
                            <td className="px-4 py-3 font-semibold">#{order.orderNumber}</td>
                            <td className="px-4 py-3 text-[#C8BCAE]">{formatDate(order.createdAt, { hour: 'numeric', minute: '2-digit' })}</td>
                            <td className="px-4 py-3 text-[#C8BCAE]">{order.orderType === 'DINE IN' ? 'Dine in' : 'Take out'}</td>
                            <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-[#E7CFA0]">{formatCurrency(order.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#33291F]">
                    <EmptyState title="No sales recorded for this date" description="Choose another date or check back after the next kiosk order." />
                  </div>
                )}
              </section>
            )}

            {page === 'orders' && (
              <section>
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-[#C8BCAE]">Showing {visibleOrders.length} of {orders.length} orders</p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <label className="relative block sm:w-64">
                      <span className="sr-only">Search orders, drinks, or order type</span>
                      <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#928577]" />
                      <input type="search" value={orderQuery} onChange={(event) => setOrderQuery(event.target.value)} placeholder="Order number or drink" className={`${fieldClass} w-full pl-9`} />
                    </label>
                    <label>
                      <span className="sr-only">Filter orders by status</span>
                      <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as OrderStatusFilter)} className={`${fieldClass} w-full capitalize sm:w-40`}>
                        <option value="all">All statuses</option>
                        <option value="new">New</option>
                        <option value="preparing">Preparing</option>
                        <option value="ready">Ready</option>
                        <option value="completed">Completed</option>
                      </select>
                    </label>
                  </div>
                </div>

                {visibleOrders.length ? (
                  <div className="overflow-x-auto rounded-xl border border-[#33291F]">
                    <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                      <thead className="bg-[#1B1511] text-xs text-[#C8BCAE]">
                        <tr><th className="px-4 py-3 font-medium">Order</th><th className="px-4 py-3 font-medium">Date &amp; time</th><th className="px-4 py-3 font-medium">Items</th><th className="px-4 py-3 font-medium">Type</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 text-right font-medium">Total</th></tr>
                      </thead>
                      <tbody className="divide-y divide-[#33291F]">
                        {visibleOrders.map((order) => (
                          <tr key={order.orderNumber} className="bg-[#17120E] transition-colors hover:bg-[#1D1712]">
                            <td className="px-4 py-4 font-semibold">#{order.orderNumber}</td>
                            <td className="px-4 py-4 text-[#C8BCAE]">{formatDate(order.createdAt, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</td>
                            <td className="px-4 py-4">
                              <p className="font-medium">{formatItemCount(orderItemCount(order))}</p>
                              <p className="mt-1 max-w-[260px] truncate text-xs text-[#C8BCAE]">{order.items.map((item) => `${item.quantity}× ${item.coffee.name}`).join(', ')}</p>
                            </td>
                            <td className="px-4 py-4 text-[#C8BCAE]">{order.orderType === 'DINE IN' ? 'Dine in' : 'Take out'}</td>
                            <td className="px-4 py-4"><StatusBadge status={order.status} /></td>
                            <td className="px-4 py-4 text-right font-mono tabular-nums text-[#E7CFA0]">{formatCurrency(order.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="rounded-xl border border-[#33291F]">
                    <EmptyState
                      title={orders.length ? 'No orders match these filters' : 'No orders yet'}
                      description={orders.length ? 'Try a different search or status.' : 'Orders placed at the kiosk will be available here.'}
                    />
                  </div>
                )}
              </section>
            )}
          </div>
        </main>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form onSubmit={saveCoffee} className="kiosk-card max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{coffees.some((coffee) => coffee.id === editing.id) ? 'Edit coffee' : 'Add coffee'}</h2>
                <p className="mt-1 text-sm text-[#C8BCAE]">Changes appear on the kiosk menu.</p>
              </div>
              <button type="button" onClick={() => setEditing(null)} className="btn-secondary min-h-10 rounded-lg px-3 text-sm">Close</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold">Name
                <input required value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} className={`${fieldClass} mt-2 w-full font-normal`} />
              </label>
              <label className="text-sm font-semibold">Price (PHP)
                <input required min="0" step="1" type="number" value={editing.price} onChange={(event) => setEditing({ ...editing, price: Number(event.target.value) })} className={`${fieldClass} mt-2 w-full font-normal`} />
              </label>
              <label className="text-sm font-semibold">Category
                <select
                  value={editing.category}
                  onChange={(event) => {
                    const category = event.target.value as Exclude<CoffeeCategory, 'all'>;
                    const categoryLabel = category === 'cold-brew' ? 'Cold Brew' : category === 'cream-latte' ? 'Cream & Latte' : 'Frappé & Blend';
                    setEditing({ ...editing, category, categoryLabel });
                  }}
                  className={`${fieldClass} mt-2 w-full font-normal`}
                >
                  <option value="cold-brew">Cold Brew</option>
                  <option value="cream-latte">Cream &amp; Latte</option>
                  <option value="frappe">Frappé &amp; Blend</option>
                </select>
              </label>
              <label className="text-sm font-semibold">Calories
                <input min="0" step="1" type="number" value={editing.calories} onChange={(event) => setEditing({ ...editing, calories: Number(event.target.value) })} className={`${fieldClass} mt-2 w-full font-normal`} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">Short notes
                <input value={editing.notes} onChange={(event) => setEditing({ ...editing, notes: event.target.value })} className={`${fieldClass} mt-2 w-full font-normal`} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">Description
                <textarea value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} rows={3} className={`${fieldClass} mt-2 min-h-24 w-full py-3 font-normal`} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">Image URL
                <input type="url" value={editing.imageUrl} onChange={(event) => setEditing({ ...editing, imageUrl: event.target.value })} className={`${fieldClass} mt-2 w-full font-normal`} />
              </label>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setEditing(null)} className="btn-secondary min-h-11 rounded-lg px-4 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="btn-gold min-h-11 rounded-lg px-5 text-sm font-bold disabled:cursor-wait disabled:opacity-50">
                {saving ? 'Saving…' : 'Save coffee'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
