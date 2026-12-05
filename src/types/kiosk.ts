export type CoffeeCategory = 'all' | 'cold-brew' | 'cream-latte' | 'frappe';

export type OrderType = 'DINE IN' | 'TAKE OUT';

export type CupSize = 'Regular (12oz)' | 'Large (16oz)' | 'Kiosk XL (20oz)';
export type IceLevel = 'Regular Crystal Ice' | 'Less Ice' | 'Extra Ice';
export type SweetnessLevel = '100% Classic' | '75% Balanced' | '50% Light' | '0% Unsweetened';
export type MilkBase = 'Whole Dairy' | 'Oat Barista' | 'Almond Milk' | 'No Milk';

export interface AddOnOption {
  id: string;
  label: string;
  price: number;
}

export interface CoffeeItem {
  id: string;
  name: string;
  category: Exclude<CoffeeCategory, 'all'>;
  categoryLabel: string;
  price: number;
  calories: number;
  badge?: string;
  notes: string;
  description: string;
  imageUrl: string;
}

export interface CartCustomization {
  size: CupSize;
  ice: IceLevel;
  sweetness: SweetnessLevel;
  milk: MilkBase;
  addOns: AddOnOption[];
}

export interface CartItem {
  cartId: string;
  coffee: CoffeeItem;
  quantity: number;
  unitPrice: number;
  customization: CartCustomization;
}

export type OrderStatus = 'new' | 'preparing' | 'ready' | 'completed';

export interface KioskOrder {
  orderNumber: string;
  orderType: OrderType;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: OrderStatus;
  createdAt: number;
}
