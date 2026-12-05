import React, { useEffect, useMemo, useState } from 'react';
import {
  CartCustomization,
  CartItem,
  CoffeeCategory,
  CoffeeItem,
  KioskOrder,
  OrderType,
} from '../types/kiosk';
import {
  COFFEE_MENU,
  DEFAULT_CUSTOMIZATION,
  calculateUnitPrice,
} from '../data/menuData';
import { BrandLogo } from './BrandLogo';
import { OrderModeSwitch } from './OrderModeSwitch';
import { CoffeeCard } from './CoffeeCard';
import { OrderTray } from './OrderTray';
import { CustomizerModal } from './CustomizerModal';
import { ReceiptModal } from './ReceiptModal';
import { ArrowLeftIcon, CloseIcon, SearchIcon, TrayIcon } from './Icons';

interface KioskTerminalProps {
  orderType: OrderType;
  initialCategory?: CoffeeCategory;
  onChangeOrderType: (type: OrderType) => void;
  onBackToWelcome: () => void;
  onOpenBaristaDashboard: () => void;
  onSubmitOrder: (order: Omit<KioskOrder, 'orderNumber' | 'status' | 'createdAt'>) => string;
}

const CATEGORY_DEFS: { id: CoffeeCategory; label: string }[] = [
  { id: 'all', label: 'All Drinks' },
  { id: 'cold-brew', label: 'Cold Brews' },
  { id: 'cream-latte', label: 'Cream & Lattes' },
  { id: 'frappe', label: 'Frappés & Blends' },
];

export const KioskTerminal: React.FC<KioskTerminalProps> = ({
  orderType,
  initialCategory = 'all',
  onChangeOrderType,
  onBackToWelcome,
  onOpenBaristaDashboard,
  onSubmitOrder,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CoffeeCategory>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isTrayOpen, setIsTrayOpen] = useState(false);
  const [customizingCoffee, setCustomizingCoffee] = useState<CoffeeItem | null>(null);
  const [receiptData, setReceiptData] = useState<{
    orderNumber: string;
    items: CartItem[];
    subtotal: number;
    tax: number;
    total: number;
  } | null>(null);

  useEffect(() => {
    if (!isTrayOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsTrayOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTrayOpen]);

  const categories = useMemo(
    () =>
      CATEGORY_DEFS.map((cat) => ({
        ...cat,
        count:
          cat.id === 'all'
            ? COFFEE_MENU.length
            : COFFEE_MENU.filter((item) => item.category === cat.id).length,
      })),
    []
  );

  const filteredMenu = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return COFFEE_MENU.filter((coffee) => {
      const matchesCategory = selectedCategory === 'all' || coffee.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        coffee.name.toLowerCase().includes(query) ||
        coffee.notes.toLowerCase().includes(query) ||
        coffee.description.toLowerCase().includes(query)
      );
    });
  }, [selectedCategory, searchQuery]);

  const addItemToCart = (
    coffee: CoffeeItem,
    quantity: number,
    customization: CartCustomization
  ) => {
    const unitPrice = calculateUnitPrice(coffee, customization);
    const addOnIds = [...customization.addOns]
      .map((a) => a.id)
      .sort()
      .join(',');
    const signatureKey = `${coffee.id}-${customization.size}-${customization.ice}-${customization.sweetness}-${customization.milk}-${addOnIds}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.cartId === signatureKey);
      if (existing) {
        return prev.map((i) =>
          i.cartId === signatureKey ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          cartId: signatureKey,
          coffee,
          quantity,
          unitPrice,
          customization,
        },
      ];
    });

    setCustomizingCoffee(null);
  };

  const handleQuickAdd = (coffee: CoffeeItem) => {
    addItemToCart(coffee, 1, DEFAULT_CUSTOMIZATION);
  };

  const updateCartQuantity = (cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartId === cartId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const tax = subtotal * 0.085;
  const total = subtotal + tax;
  const totalCups = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const submittedItems = [...cart];
    const orderNumber = onSubmitOrder({
      orderType,
      items: submittedItems,
      subtotal,
      tax,
      total,
    });
    setIsTrayOpen(false);
    setReceiptData({
      orderNumber,
      items: submittedItems,
      subtotal,
      tax,
      total,
    });
  };

  const handleResetAfterReceipt = () => {
    setReceiptData(null);
    setCart([]);
    onBackToWelcome();
  };

  const activeCategoryLabel =
    categories.find((c) => c.id === selectedCategory)?.label ?? 'All Drinks';

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] w-full flex flex-col bg-[#11100E] text-[#F4F1EA] lg:overflow-hidden select-none">
      {/* Top Kiosk Header */}
      <header className="sticky top-0 z-30 h-16 sm:h-[72px] px-4 sm:px-6 border-b border-[#24211D] bg-[#141311]/95 backdrop-blur-sm flex items-center justify-between gap-3 flex-shrink-0">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={onBackToWelcome}
            className="btn-secondary px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer min-h-[40px] flex-shrink-0"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>

          <div className="hidden sm:block">
            <BrandLogo size="sm" />
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenBaristaDashboard}
            className="hidden sm:inline-flex btn-secondary px-3.5 py-2 rounded-xl text-xs font-semibold items-center cursor-pointer min-h-[40px]"
          >
            Barista
          </button>

          <OrderModeSwitch value={orderType} onChange={onChangeOrderType} />

          {/* Mobile & Tablet Order Tray Trigger */}
          <button
            type="button"
            onClick={() => setIsTrayOpen(true)}
            className="lg:hidden btn-gold px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center gap-1.5 sm:gap-2 cursor-pointer min-h-[36px] sm:min-h-[40px]"
          >
            <TrayIcon className="w-4 h-4" />
            <span className="tabular-nums">
              {totalCups > 0 ? `Order (${totalCups})` : 'Order'}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Horizontal Category Filter Strip */}
      <nav
        aria-label="Drink categories"
        className="lg:hidden px-4 py-3 border-b border-[#24211D] bg-[#131210] flex items-center gap-2 overflow-x-auto flex-shrink-0"
      >
        {categories.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap inline-flex items-center gap-2 border transition-colors cursor-pointer min-h-[38px] ${
                active
                  ? 'bg-[#241F17] border-[#C9A86A]/70 text-[#F4F1EA]'
                  : 'bg-[#181613] border-[#292621] text-[#A8A296] hover:text-[#F4F1EA]'
              }`}
            >
              <span>{cat.label}</span>
              <span className="font-mono text-[11px] text-[#D4B475] tabular-nums">{cat.count}</span>
            </button>
          );
        })}
      </nav>

      {/* Main 3-Region Workspace */}
      <div className="flex-1 flex min-h-0">
        {/* Desktop Left Category Rail */}
        <aside className="hidden lg:flex lg:w-60 xl:w-64 flex-shrink-0 border-r border-[#24211D] bg-[#131210] p-4 flex-col justify-between">
          <nav aria-label="Menu categories" className="space-y-1.5">
            <div className="text-xs font-semibold text-[#8E887D] px-3 pb-2">Categories</div>
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full text-left px-3.5 py-3 rounded-xl border transition-colors cursor-pointer flex items-center justify-between min-h-[46px] ${
                    active
                      ? 'bg-[#221E17] border-[#C9A86A]/70 text-[#F4F1EA]'
                      : 'bg-transparent border-transparent text-[#A8A296] hover:bg-[#191714] hover:text-[#F4F1EA]'
                  }`}
                >
                  <span className="text-sm font-semibold">{cat.label}</span>
                  <span
                    className={`font-mono text-xs px-2 py-0.5 rounded-md tabular-nums ${
                      active
                        ? 'bg-[#151310] text-[#E7CFA0] border border-[#C9A86A]/35'
                        : 'text-[#8E887D]'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="p-4 rounded-xl bg-[#181613] border border-[#26231F]">
            <div className="text-xs font-semibold text-[#E7CFA0] mb-1">Crystal Ice Standard</div>
            <p className="text-xs text-[#A8A296] leading-relaxed">
              Every drink is brewed to order and poured over slow-melt block ice for balanced flavor.
            </p>
          </div>
        </aside>

        {/* Center Menu Catalog */}
        <main className="flex-1 min-w-0 lg:overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#11100E]">
          {/* Section Header & Search */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#F4F1EA]">
                {activeCategoryLabel}
              </h1>
              <p className="text-xs sm:text-sm text-[#A8A296] mt-1 tabular-nums">
                {filteredMenu.length} {filteredMenu.length === 1 ? 'selection' : 'selections'}{' '}
                available
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <SearchIcon className="w-4 h-4 text-[#8E887D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search flavor or notes"
                aria-label="Search iced coffee menu"
                className="w-full min-h-[42px] pl-10 pr-9 rounded-xl bg-[#171614] border border-[#2B2722] text-sm text-[#F4F1EA] placeholder:text-[#8E887D] focus:border-[#C9A86A] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md text-[#8E887D] hover:text-[#F4F1EA] inline-flex items-center justify-center cursor-pointer"
                >
                  <CloseIcon className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {filteredMenu.length === 0 ? (
            <div className="kiosk-card rounded-2xl p-10 text-center max-w-md mx-auto my-12">
              <p className="text-base font-semibold text-[#F4F1EA]">
                No drinks match &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="text-xs text-[#A8A296] mt-1.5">
                Try clearing your filter or browsing all iced coffees.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-5 btn-secondary px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Show All Drinks
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 pb-6">
              {filteredMenu.map((coffee) => (
                <CoffeeCard
                  key={coffee.id}
                  coffee={coffee}
                  onCustomize={setCustomizingCoffee}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          )}
        </main>

        {/* Desktop Right Persistent Order Tray */}
        <aside className="hidden lg:block lg:w-[330px] xl:w-[370px] flex-shrink-0 border-l border-[#24211D]">
          <OrderTray
            orderType={orderType}
            cart={cart}
            subtotal={subtotal}
            tax={tax}
            total={total}
            totalCups={totalCups}
            onUpdateQuantity={updateCartQuantity}
            onClearCart={() => setCart([])}
            onCheckout={handleCheckout}
          />
        </aside>
      </div>

      {/* Mobile & Tablet Order Tray Drawer */}
      {isTrayOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-black/75 flex justify-end"
          onClick={() => setIsTrayOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Your Order"
            className="w-full max-w-sm h-full border-l border-[#2B2722] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <OrderTray
              orderType={orderType}
              cart={cart}
              subtotal={subtotal}
              tax={tax}
              total={total}
              totalCups={totalCups}
              onUpdateQuantity={updateCartQuantity}
              onClearCart={() => setCart([])}
              onCheckout={handleCheckout}
              onCloseDrawer={() => setIsTrayOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Customizer Dialog */}
      {customizingCoffee && (
        <CustomizerModal
          coffee={customizingCoffee}
          onClose={() => setCustomizingCoffee(null)}
          onConfirmAdd={addItemToCart}
        />
      )}

      {/* Digital Queue Receipt Dialog */}
      {receiptData && (
        <ReceiptModal
          orderNumber={receiptData.orderNumber}
          orderType={orderType}
          items={receiptData.items}
          subtotal={receiptData.subtotal}
          tax={receiptData.tax}
          total={receiptData.total}
          onStartNewOrder={handleResetAfterReceipt}
        />
      )}
    </div>
  );
};
