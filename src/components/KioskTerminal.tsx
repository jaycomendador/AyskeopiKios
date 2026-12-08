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
  DEFAULT_CUSTOMIZATION,
  MENU_SECTIONS,
  calculateUnitPrice,
} from '../data/menuData';
import { BrandLogo } from './BrandLogo';
import { OrderModeSwitch } from './OrderModeSwitch';
import { CoffeeCard } from './CoffeeCard';
import { OrderTray } from './OrderTray';
import { CustomizerModal } from './CustomizerModal';
import { ReceiptModal } from './ReceiptModal';
import { FullscreenToggle } from './FullscreenToggle';
import { ArrowLeftIcon, CloseIcon, SearchIcon, TrayIcon } from './Icons';

interface KioskTerminalProps {
  coffees: CoffeeItem[];
  orderType: OrderType;
  initialCategory?: CoffeeCategory;
  initialCoffee?: CoffeeItem | null;
  onChangeOrderType: (type: OrderType) => void;
  onBackToWelcome: () => void;
  onSubmitOrder: (order: Omit<KioskOrder, 'orderNumber' | 'status' | 'createdAt'>) => Promise<string> | string;
}

const CATEGORY_DEFS: { id: CoffeeCategory; label: string }[] = [
  { id: 'all', label: 'All Drinks' },
  { id: 'cold-brew', label: 'Cold Brews' },
  { id: 'cream-latte', label: 'Cream & Lattes' },
  { id: 'frappe', label: 'Frappés & Blends' },
];

export const KioskTerminal: React.FC<KioskTerminalProps> = ({
  coffees,
  orderType,
  initialCategory = 'all',
  initialCoffee = null,
  onChangeOrderType,
  onBackToWelcome,
  onSubmitOrder,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CoffeeCategory>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isTrayOpen, setIsTrayOpen] = useState(false);
  const [customizingCoffee, setCustomizingCoffee] = useState<CoffeeItem | null>(initialCoffee);
  const [editingCartItem, setEditingCartItem] = useState<CartItem | null>(null);
  const [receiptData, setReceiptData] = useState<{
    orderNumber: string;
    items: CartItem[];
    subtotal: number;
    tax: number;
    total: number;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  useEffect(() => {
    if (!isTrayOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsTrayOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTrayOpen]);

  // ── Organized data: category counts ─────────────────────────────────────
  const categories = useMemo(
    () =>
      CATEGORY_DEFS.map((cat) => ({
        ...cat,
        count:
          cat.id === 'all'
            ? coffees.length
            : coffees.filter((item) => item.category === cat.id).length,
      })),
    [coffees]
  );

  // ── Organized data: price tiers ─────────────────────────────────────────
  const priceTiers = useMemo(
    () => [
      { label: 'Under ₱400', min: 0, max: 399 },
      { label: '₱400+', min: 400, max: 999 },
    ],
    []
  );

  // ── Filtered menu ───────────────────────────────────────────────────────
  const filteredMenu = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return coffees.filter((coffee) => {
      const matchesCategory = selectedCategory === 'all' || coffee.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        coffee.name.toLowerCase().includes(query) ||
        coffee.notes.toLowerCase().includes(query) ||
        coffee.description.toLowerCase().includes(query)
      );
    });
  }, [coffees, selectedCategory, searchQuery]);

  // ── Cart logic ──────────────────────────────────────────────────────────
  const addItemToCart = (
    coffee: CoffeeItem,
    quantity: number,
    customization: CartCustomization,
    replacingCartId?: string
  ) => {
    const unitPrice = calculateUnitPrice(coffee, customization);
    const addOnIds = [...customization.addOns]
      .map((a) => a.id)
      .sort()
      .join(',');
    const signatureKey = `${coffee.id}-${customization.size}-${customization.ice}-${customization.sweetness}-${customization.milk}-${addOnIds}`;

    setCart((prev) => {
      const withoutOld = replacingCartId
        ? prev.filter((item) => item.cartId !== replacingCartId)
        : prev;

      const existing = withoutOld.find((i) => i.cartId === signatureKey);
      if (existing) {
        return withoutOld.map((i) =>
          i.cartId === signatureKey ? { ...i, quantity: i.quantity + quantity } : i
        );
      }

      return [
        ...withoutOld,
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
    setEditingCartItem(null);
  };

  const handleQuickAdd = (coffee: CoffeeItem) => {
    addItemToCart(coffee, 1, DEFAULT_CUSTOMIZATION);
  };

  const handleOpenCustomize = (coffee: CoffeeItem) => {
    setEditingCartItem(null);
    setCustomizingCoffee(coffee);
  };

  const handleEditCartItem = (item: CartItem) => {
    setIsTrayOpen(false);
    setEditingCartItem(item);
    setCustomizingCoffee(item.coffee);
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

  const handleCheckout = async () => {
    if (cart.length === 0 || isSubmitting) return;
    setIsSubmitting(true);
    setCheckoutError('');
    const submittedItems = [...cart];
    try {
      const orderNumber = await onSubmitOrder({ orderType, items: submittedItems, subtotal, tax, total });
      setIsTrayOpen(false);
      setReceiptData({ orderNumber, items: submittedItems, subtotal, tax, total });
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : 'Could not place your order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAfterReceipt = () => {
    setReceiptData(null);
    setCart([]);
    onBackToWelcome();
  };

  const activeCategoryLabel =
    categories.find((c) => c.id === selectedCategory)?.label ?? 'All Drinks';

  const activeCategoryDescription =
    selectedCategory === 'all'
      ? 'Browse by drink family or tap any pour to customize size, ice, and milk.'
      : MENU_SECTIONS.find((s) => s.id === selectedCategory)?.description ?? '';

  const showGroupedSections = selectedCategory === 'all' && searchQuery.trim() === '';

  return (
    <div className="h-full w-full flex flex-col bg-[#14100D] text-[#F7F1E7] overflow-hidden select-none">
      {/* Top Kiosk Header */}
      <header className="sticky top-0 z-30 h-16 sm:h-[72px] px-3 sm:px-6 border-b border-[#2B221B] bg-[#14100D]/95 backdrop-blur-md flex items-center justify-between gap-3 flex-shrink-0">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button
            type="button"
            aria-label="Return to welcome screen"
            onClick={onBackToWelcome}
            className="btn-secondary min-h-[40px] min-w-[40px] flex-shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold sm:px-4"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Home</span>
          </button>

          <div className="hidden sm:block">
            <BrandLogo size="sm" />
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <FullscreenToggle />
          <OrderModeSwitch value={orderType} onChange={onChangeOrderType} />

          {/* Mobile & Tablet Order Tray Trigger */}
          <button
            type="button"
            aria-label={totalCups > 0 ? `Open order tray, ${totalCups} cups` : 'Open order tray'}
            onClick={() => setIsTrayOpen(true)}
            className="xl:hidden btn-gold inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold sm:min-w-0 sm:px-4 sm:py-2 sm:text-xs"
          >
            <TrayIcon className="w-4 h-4" />
            <span className="hidden tabular-nums min-[400px]:inline">
              {totalCups > 0 ? `Order (${totalCups})` : 'Order'}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Horizontal Category Filter Strip */}
      <nav
        aria-label="Drink categories"
        className="xl:hidden px-4 py-3 border-b border-[#2B221B] bg-[#17120E] flex items-center gap-2 overflow-x-auto flex-shrink-0"
      >
        {categories.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center gap-2 border transition-colors cursor-pointer min-h-[38px] ${
                active
                  ? 'bg-[#2B2219] border-[#E2C185]/70 text-[#F7F1E7]'
                  : 'bg-[#1D1612] border-[#2F261F] text-[#C8BCAE] hover:text-[#F7F1E7]'
              }`}
            >
              <span>{cat.label}</span>
              <span className="font-mono text-[11px] text-[#E2C185] tabular-nums">{cat.count}</span>
            </button>
          );
        })}
      </nav>

      {/* Main 3-Region Workspace */}
      <div className="flex-1 flex min-h-0">
        {/* Desktop Left Sidebar: Categories + Barista Picks + Ordering Guide */}
        <aside className="hidden xl:flex xl:w-64 flex-shrink-0 border-r border-[#2B221B] bg-[#17120E] p-4 flex-col justify-between overflow-y-auto">
          <nav aria-label="Menu categories" className="space-y-1.5 mb-6">
            <div className="text-xs font-semibold text-[#A89C8E] px-3 pb-2">Categories</div>
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full text-left px-3.5 py-3 rounded-2xl border transition-colors cursor-pointer flex items-center justify-between min-h-[46px] ${
                    active
                      ? 'bg-[#292018] border-[#E2C185]/65 text-[#F7F1E7]'
                      : 'bg-transparent border-transparent text-[#C8BCAE] hover:bg-[#1F1813] hover:text-[#F7F1E7]'
                  }`}
                >
                  <span className="text-sm font-semibold">{cat.label}</span>
                  <span
                    className={`font-mono text-xs px-2 py-0.5 rounded-full tabular-nums ${
                      active
                        ? 'bg-[#17120E] text-[#F0D9AA] border border-[#E2C185]/35'
                        : 'text-[#A89C8E]'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
            {/* Barista Picks single link */}
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setCustomizingCoffee(null);
              }}
              className="w-full text-left px-3.5 py-3 rounded-2xl border border-[#E2C185]/40 bg-[#1B1511]/40 text-[#F7F1E7] hover:bg-[#241C16] hover:border-[#E2C185]/60 transition-colors cursor-pointer flex items-center justify-between min-h-[46px]"
            >
              <span className="text-sm font-semibold flex items-center gap-2">
                Barista Picks
                <span className="font-mono text-xs text-[#D4B475]">5</span>
              </span>
            </button>
          </nav>

          {/* Ordering Guide Panel */}
          <div className="p-4 rounded-2xl bg-[#1D1713] border border-[#2F261F] space-y-1.5">
            <div className="text-xs font-semibold text-[#E2C185]">Ordering Guide</div>
            <p className="text-xs text-[#C8BCAE] leading-relaxed">
              <strong className="font-semibold text-[#F7F1E7]">Quick Add</strong> pours Regular
              (12oz) with regular ice &amp; whole dairy at menu price. Tap any drink to customize.
            </p>
            <p className="text-xs text-[#C8BCAE] leading-relaxed mt-1">
              <strong className="font-semibold text-[#F7F1E7]">Customize</strong> size, ice,
              sweetness, milk, and add-ons before adding to your tray.
            </p>
          </div>
        </aside>

        {/* Center Menu Catalog */}
        <main className="flex-1 min-h-0 min-w-0 overflow-y-auto overscroll-contain p-4 sm:p-6 lg:p-8 bg-[#14100D]">
          {/* Section Header & Search */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#2B221B] mb-6">
            <div>
              <h1 className="font-serifDisplay text-3xl sm:text-4xl text-[#F7F1E7]">
                {activeCategoryLabel}
              </h1>
              <p className="text-xs sm:text-sm text-[#C8BCAE] mt-1">
                {activeCategoryDescription}
              </p>
            </div>

            <div className="relative w-full sm:w-64 flex-shrink-0">
              <SearchIcon className="w-4 h-4 text-[#A89C8E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search flavor or notes"
                aria-label="Search iced coffee menu"
                className="w-full min-h-[42px] pl-10 pr-9 rounded-full bg-[#1B1511] border border-[#342A22] text-sm text-[#F7F1E7] placeholder:text-[#A89C8E] focus:border-[#E2C185] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full text-[#A89C8E] hover:text-[#F7F1E7] inline-flex items-center justify-center cursor-pointer"
                >
                  <CloseIcon className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {filteredMenu.length === 0 ? (
            <div className="kiosk-card rounded-3xl p-10 text-center max-w-md mx-auto my-12">
              <p className="text-base font-semibold text-[#F7F1E7]">
                No drinks match &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="text-xs text-[#C8BCAE] mt-1.5">
                Try clearing your filter or browsing all iced coffees.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-5 btn-secondary px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
              >
                Show All Drinks
              </button>
            </div>
          ) : showGroupedSections ? (
            <div className="space-y-10 pb-6">
              {MENU_SECTIONS.map((section) => {
                const sectionDrinks = coffees.filter((c) => c.category === section.id);
                return (
                  <section key={section.id} aria-labelledby={`section-${section.id}`}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                      <div>
                        <h2
                          id={`section-${section.id}`}
                          className="font-serifDisplay text-2xl text-[#F0D9AA]"
                        >
                          {section.label}
                        </h2>
                        <p className="text-xs text-[#C8BCAE] mt-0.5">{section.description}</p>
                      </div>
                      <span className="font-mono text-xs text-[#A89C8E] tabular-nums">
                        {sectionDrinks.length} {sectionDrinks.length === 1 ? 'drink' : 'drinks'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-5">
                      {sectionDrinks.map((coffee) => (
                        <CoffeeCard
                          key={coffee.id}
                          coffee={coffee}
                          onCustomize={handleOpenCustomize}
                          onQuickAdd={handleQuickAdd}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-5 pb-6">
              {filteredMenu.map((coffee) => (
                <CoffeeCard
                  key={coffee.id}
                  coffee={coffee}
                  onCustomize={handleOpenCustomize}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          )}
        </main>

        {/* Desktop Right Persistent Order Tray */}
        <aside className="hidden xl:block xl:w-[340px] 2xl:w-[370px] flex-shrink-0 border-l border-[#2B221B]">
          <OrderTray
            orderType={orderType}
            cart={cart}
            subtotal={subtotal}
            tax={tax}
            total={total}
            totalCups={totalCups}
            onUpdateQuantity={updateCartQuantity}
            onEditItem={handleEditCartItem}
            onClearCart={() => setCart([])}
            onCheckout={handleCheckout}
          />
        </aside>
      </div>

      {/* Mobile & Tablet Order Tray Drawer */}
      {isTrayOpen && (
        <div
          className="fixed inset-0 z-40 xl:hidden bg-black/75 flex justify-end"
          onClick={() => setIsTrayOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Your Order"
            className="w-full max-w-sm h-full border-l border-[#342A22] shadow-2xl"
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
              onEditItem={handleEditCartItem}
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
          editingItem={editingCartItem}
          onClose={() => {
            setCustomizingCoffee(null);
            setEditingCartItem(null);
          }}
          onConfirmAdd={addItemToCart}
        />
      )}

      {/* Digital Queue Receipt Dialog */}
      {checkoutError && (
        <div role="alert" className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-red-900 bg-[#211512] px-4 py-3 text-sm text-red-200 shadow-xl">
          {checkoutError}
        </div>
      )}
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
