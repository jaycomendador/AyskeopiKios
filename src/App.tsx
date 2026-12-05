import React, { useEffect, useRef, useState } from 'react';
import { CoffeeCategory, KioskOrder, OrderStatus, OrderType } from './types/kiosk';
import { AttractScreen } from './components/AttractScreen';
import { KioskTerminal } from './components/KioskTerminal';
import { BaristaDashboard } from './components/BaristaDashboard';

const ORDERS_STORAGE_KEY = 'ayskeopi-kiosk-orders';

const loadOrders = (): KioskOrder[] => {
  try {
    const savedOrders = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!savedOrders) return [];
    const parsed: unknown = JSON.parse(savedOrders);
    return Array.isArray(parsed) ? (parsed as KioskOrder[]) : [];
  } catch {
    return [];
  }
};

export const App: React.FC = () => {
  const [screen, setScreen] = useState<'attract' | 'terminal' | 'barista'>('attract');
  const [orderType, setOrderType] = useState<OrderType>('DINE IN');
  const [initialCategory, setInitialCategory] = useState<CoffeeCategory>('all');
  const [orders, setOrders] = useState<KioskOrder[]>(loadOrders);
  const nextOrderNumber = useRef(101);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Keep the in-memory queue usable when browser storage is unavailable.
    }
    const largestNumber = orders.reduce((largest, order) => {
      const number = Number(order.orderNumber.replace(/^A-/, ''));
      return Number.isFinite(number) ? Math.max(largest, number) : largest;
    }, 100);
    nextOrderNumber.current = Math.max(nextOrderNumber.current, largestNumber + 1);
  }, [orders]);

  const handleStartOrdering = (category: 'all' | 'cold-brew' = 'all') => {
    setInitialCategory(category);
    setScreen('terminal');
  };

  const handleSubmitOrder = (order: Omit<KioskOrder, 'orderNumber' | 'status' | 'createdAt'>) => {
    const orderNumber = `A-${nextOrderNumber.current++}`;
    setOrders((current) => [
      ...current,
      { ...order, orderNumber, status: 'new', createdAt: Date.now() },
    ]);
    return orderNumber;
  };

  const handleUpdateOrderStatus = (orderNumber: string, status: OrderStatus) => {
    setOrders((current) =>
      current.map((order) => (order.orderNumber === orderNumber ? { ...order, status } : order))
    );
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#11100E] text-[#F4F1EA]">
      {screen === 'barista' ? (
        <BaristaDashboard
          orders={orders}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onBackToKiosk={() => setScreen('attract')}
        />
      ) : screen === 'attract' ? (
        <AttractScreen
          orderType={orderType}
          onSelectOrderType={setOrderType}
          onStartOrdering={handleStartOrdering}
          onOpenBaristaDashboard={() => setScreen('barista')}
          activeOrderCount={orders.filter((order) => order.status !== 'completed').length}
        />
      ) : (
        <KioskTerminal
          orderType={orderType}
          initialCategory={initialCategory}
          onChangeOrderType={setOrderType}
          onBackToWelcome={() => setScreen('attract')}
          onOpenBaristaDashboard={() => setScreen('barista')}
          onSubmitOrder={handleSubmitOrder}
        />
      )}
    </div>
  );
};

export default App;
