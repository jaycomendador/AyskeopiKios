import React, { useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { CoffeeCategory, CoffeeItem, KioskOrder, OrderType } from './types/kiosk';
import { AttractScreen } from './components/AttractScreen';
import { KioskTerminal } from './components/KioskTerminal';
import { BaristaDashboard } from './components/BaristaDashboard';
import { BaristaLogin } from './components/BaristaLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { BrandLogo } from './components/BrandLogo';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { COFFEE_MENU } from './data/menuData';

const ORDERS_STORAGE_KEY = 'ayskeopi-kiosk-orders';

const getInitialScreen = (): 'attract' | 'terminal' | 'barista' | 'admin' =>
  window.location.hash === '#menu' ? 'terminal' : window.location.hash === '#barista' ? 'barista' : window.location.hash === '#admin' ? 'admin' : 'attract';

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
  const [screen, setScreen] = useState<'attract' | 'terminal' | 'barista' | 'admin'>(getInitialScreen);
  const [orderType, setOrderType] = useState<OrderType>('DINE IN');
  const [initialCategory, setInitialCategory] = useState<CoffeeCategory>('all');
  const [initialCoffee, setInitialCoffee] = useState<CoffeeItem | null>(null);
  const [orders, setOrders] = useState<KioskOrder[]>(loadOrders);
  const [session, setSession] = useState<Session | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isRoleReady, setIsRoleReady] = useState(false);
  const [userRole, setUserRole] = useState<'barista' | 'admin' | null>(null);
  const [coffees, setCoffees] = useState<CoffeeItem[]>(COFFEE_MENU);
  const nextOrderNumber = useRef(101);

  useEffect(() => {
    if (!supabase) {
      setIsAuthReady(true);
      return;
    }
    const client = supabase;
    const loadRole = async (nextSession: Session | null) => {
      setUserRole(null);
      if (!nextSession) { setIsRoleReady(true); return; }
      setIsRoleReady(false);
      const { data, error } = await client.from('profiles').select('role').eq('id', nextSession.user.id).maybeSingle();
      if (error) console.error('Could not load staff role:', error.message);
      setUserRole(data?.role === 'admin' ? 'admin' : data?.role === 'barista' ? 'barista' : null);
      setIsRoleReady(true);
    };
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsAuthReady(true);
      void loadRole(nextSession);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    const loadCoffeeMenu = async () => {
      const { data, error } = await client.from('coffee_menu').select('id,item');
      if (error) { console.error('Could not load managed coffee menu:', error.message); return; }
      if (data?.length) setCoffees(data.map((row) => row.item as CoffeeItem));
      else if (screen === 'admin' && userRole === 'admin') {
        const { error: seedError } = await client.from('coffee_menu').upsert(COFFEE_MENU.map((item) => ({ id: item.id, item })));
        if (seedError) console.error('Could not initialize coffee menu:', seedError.message);
        else setCoffees(COFFEE_MENU);
      }
    };
    void loadCoffeeMenu();
    const channel = client.channel('coffee-menu').on('postgres_changes', { event: '*', schema: 'public', table: 'coffee_menu' }, () => void loadCoffeeMenu()).subscribe();
    return () => { void client.removeChannel(channel); };
  }, [screen, userRole]);

  useEffect(() => {
    if ((screen !== 'barista' && screen !== 'admin') || !session || !supabase) return;
    const client = supabase;
    const loadRemoteOrders = async () => {
      const { data, error } = await client.from('orders').select('*').order('created_at', { ascending: true });
      if (error) { console.error('Could not load Supabase orders:', error.message); return; }
      setOrders((data ?? []).map((row) => ({
        orderNumber: row.order_number, orderType: row.order_type as OrderType,
        items: row.items as KioskOrder['items'], subtotal: Number(row.subtotal), tax: Number(row.tax),
        total: Number(row.total), status: row.status as KioskOrder['status'],
        createdAt: new Date(row.created_at).getTime(),
      })));
    };
    void loadRemoteOrders();
    const channel = client.channel('kiosk-orders').on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => void loadRemoteOrders()).subscribe();
    return () => { void client.removeChannel(channel); };
  }, [screen, session]);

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

  const handleStartOrdering = (
    category: 'all' | 'cold-brew' = 'all',
    selectedCoffee: CoffeeItem | null = null
  ) => {
    setInitialCategory(category);
    setInitialCoffee(selectedCoffee);
    setScreen('terminal');
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}#menu`
    );
  };

  const handleBackToWelcome = () => {
    setInitialCoffee(null);
    setScreen('attract');
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}`
    );
  };

  const handleOpenBarista = () => {
    setScreen('barista');
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}#barista`
    );
  };

  const handleSaveCoffee = async (coffee: CoffeeItem) => {
    if (!supabase) throw new Error('Supabase is unavailable');
    const { error } = await supabase.from('coffee_menu').upsert({ id: coffee.id, item: coffee, updated_at: new Date().toISOString() });
    if (error) throw error;
    setCoffees((current) => [...current.filter((item) => item.id !== coffee.id), coffee]);
  };

  const handleDeleteCoffee = async (id: string) => {
    if (!supabase) throw new Error('Supabase is unavailable');
    const { error } = await supabase.from('coffee_menu').delete().eq('id', id);
    if (error) throw error;
    setCoffees((current) => current.filter((item) => item.id !== id));
  };

  const handleSubmitOrder = async (order: Omit<KioskOrder, 'orderNumber' | 'status' | 'createdAt'>) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.rpc('place_kiosk_order', {
        p_order_type: order.orderType,
        p_items: order.items,
        p_subtotal: order.subtotal,
        p_tax: order.tax,
        p_total: order.total,
      });
      if (error) throw new Error(`Could not save order to Supabase: ${error.message}`);
      return data;
    }
    const orderNumber = `A-${nextOrderNumber.current++}`;
    setOrders((current) => [
      ...current,
      { ...order, orderNumber, status: 'new', createdAt: Date.now() },
    ]);
    return orderNumber;
  };

  const handleUpdateOrderStatus = async (orderNumber: string, status: KioskOrder['status']) => {
    const previousStatus = orders.find((order) => order.orderNumber === orderNumber)?.status;
    setOrders((current) => current.map((order) => order.orderNumber === orderNumber ? { ...order, status } : order));
    if (isSupabaseConfigured && supabase) {
      const id = Number(orderNumber.replace(/^A-/, '')) - 100;
      const { error } = await supabase.from('orders').update({ status }).eq('id', id);
      if (error) {
        setOrders((current) => current.map((order) =>
          order.orderNumber === orderNumber && previousStatus
            ? { ...order, status: previousStatus }
            : order
        ));
        console.error('Could not update Supabase order:', error.message);
        throw error;
      }
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) console.error('Could not sign out:', error.message);
  };

  const handleLeaveBarista = () => {
    setScreen('attract');
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
  };

  return (
    <div className="h-full w-full overflow-hidden bg-[#14100D] text-[#F5EFE6]">
      {screen === 'barista' || screen === 'admin' ? (
        !isAuthReady ? (
          <main className="flex h-full items-center justify-center bg-[#14100D] px-4 text-sm text-[#C8BCAE]" role="status">
            Restoring your secure session…
          </main>
        ) : session && !isRoleReady ? (
          <main className="flex h-full items-center justify-center bg-[#14100D] px-4 text-sm text-[#C8BCAE]" role="status">Checking staff access…</main>
        ) : session && userRole ? (
          screen === 'admin' ? (
            userRole === 'admin' ? <AdminDashboard orders={orders} coffees={coffees} onSaveCoffee={handleSaveCoffee} onDeleteCoffee={handleDeleteCoffee} onSignOut={handleSignOut} /> :
              <main className="flex h-full items-center justify-center overflow-y-auto bg-[#14100D] px-5 py-10" role="alert">
                <section className="kiosk-card w-full max-w-md rounded-2xl p-6 text-center sm:p-8">
                  <div className="mb-7 flex justify-center"><BrandLogo size="sm" /></div>
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#6B5739] bg-[#241C14] text-[#E7CFA0]" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                      <path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                  </span>
                  <h1 className="mt-5 text-xl font-semibold tracking-[-0.02em] text-[#F7F1E7]">Administrator access required</h1>
                  <p className="mx-auto mt-2 max-w-[36ch] text-sm leading-6 text-[#C8BCAE]">
                    This workspace includes sales, cash records, order history, and menu controls. Your account needs the administrator role to open it.
                  </p>
                  <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#42362B] bg-[#17120E] px-3 py-1.5 text-xs text-[#C8BCAE]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D4B475]" aria-hidden="true" />
                    Signed in with {userRole} access
                  </p>
                  <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
                    <button onClick={handleLeaveBarista} className="btn-secondary min-h-11 rounded-lg px-4 text-sm font-semibold">Return to kiosk</button>
                    <button onClick={handleSignOut} className="btn-gold min-h-11 rounded-lg px-4 text-sm font-bold">Sign out</button>
                  </div>
                  <p className="mt-5 text-xs leading-5 text-[#928577]">Ask an administrator to update your role in staff settings.</p>
                </section>
              </main>
          ) : <BaristaDashboard orders={orders} onUpdateOrderStatus={handleUpdateOrderStatus} onSignOut={handleSignOut} />
        ) : session ? (
          <main className="flex h-full flex-col items-center justify-center gap-4 bg-[#14100D] px-6 text-center text-[#E7CFA0]" role="alert"><p>Your account does not have staff access. Ask an administrator to assign a role.</p><button onClick={handleSignOut} className="btn-secondary min-h-11 rounded-xl px-4">Sign out</button></main>
        ) : (
          <BaristaLogin
            isConfigured={isSupabaseConfigured}
            onBackToKiosk={handleLeaveBarista}
            audience={screen === 'admin' ? 'admin' : 'barista'}
            onAudienceChange={(audience) => {
              const nextScreen = audience === 'admin' ? 'admin' : 'barista';
              setScreen(nextScreen);
              window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${nextScreen}`);
            }}
          />
        )
      ) : screen === 'attract' ? (
        <AttractScreen
          coffees={coffees}
          orderType={orderType}
          onSelectOrderType={setOrderType}
          onStartOrdering={handleStartOrdering}
          onOpenBarista={handleOpenBarista}
        />
      ) : (
        <KioskTerminal
          coffees={coffees}
          orderType={orderType}
          initialCategory={initialCategory}
          initialCoffee={initialCoffee}
          onChangeOrderType={setOrderType}
          onBackToWelcome={handleBackToWelcome}
          onSubmitOrder={handleSubmitOrder}
        />
      )}
    </div>
  );
};

export default App;
