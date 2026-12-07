import { AddOnOption, CartCustomization, CoffeeCategory, CoffeeItem } from '../types/kiosk';

export const DEFAULT_CUSTOMIZATION: CartCustomization = {
  size: 'Regular (12oz)',
  ice: 'Regular Crystal Ice',
  sweetness: '100% Classic',
  milk: 'Whole Dairy',
  addOns: [],
};

export const MENU_SECTIONS: {
  id: Exclude<CoffeeCategory, 'all'>;
  label: string;
  description: string;
}[] = [
  {
    id: 'cold-brew',
    label: 'Cold Brews',
    description: 'Slow-steeped 18 hours for low acidity and clean cocoa depth.',
  },
  {
    id: 'cream-latte',
    label: 'Cream & Lattes',
    description: 'Chilled espresso layered with house cream, honey, or oat milk.',
  },
  {
    id: 'frappe',
    label: 'Frappés & Blends',
    description: 'Rich micro-blended espresso finishes with caramel, ganache, or pecan.',
  },
];

export function calculateUnitPrice(
  coffee: CoffeeItem,
  customization: Pick<CartCustomization, 'size' | 'milk' | 'addOns'>
): number {
  const sizeDelta = SIZE_PRICE_DELTA[customization.size] ?? 0;
  const milkDelta = MILK_PRICE_DELTA[customization.milk] ?? 0;
  const addOnsDelta = customization.addOns.reduce((sum, item) => sum + item.price, 0);
  return coffee.price + sizeDelta + milkDelta + addOnsDelta;
}

export const SIZE_PRICE_DELTA: Record<string, number> = {
  'Regular (12oz)': 0,
  'Large (16oz)': 50,
  'Kiosk XL (20oz)': 85,
};

export const MILK_PRICE_DELTA: Record<string, number> = {
  'Whole Dairy': 0,
  'Oat Barista': 55,
  'Almond Milk': 50,
  'No Milk': 0,
};

export const ADD_ON_OPTIONS: AddOnOption[] = [
  { id: 'espresso-shot', label: 'Extra Single-Origin Shot', price: 80 },
  { id: 'cold-foam', label: 'Velvet Sweet Cream Foam', price: 60 },
  { id: 'caramel-drizzle', label: 'Burnished Caramel Drizzle', price: 40 },
  { id: 'vanilla-bean', label: 'Madagascar Vanilla Syrup', price: 40 },
];

export const COFFEE_MENU: CoffeeItem[] = [
  {
    id: 'vanilla-bean-cold-brew',
    name: 'Vanilla Bean Cold Brew',
    category: 'cold-brew',
    categoryLabel: 'Cold Brew',
    price: 350,
    calories: 140,
    badge: 'BESTSELLER',
    notes: 'Madagascar Vanilla • Dark Cocoa • Silky Cream',
    description: '18-hour slow-steeped Ethiopian & Colombian blend poured over crystal block ice with hand-whipped vanilla bean cream.',
    imageUrl: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=700&q=85',
  },
  {
    id: 'pistachio-cream-iced',
    name: 'Pistachio Cream Iced Coffee',
    category: 'cream-latte',
    categoryLabel: 'Cream & Latte',
    price: 400,
    calories: 230,
    badge: 'NEW',
    notes: 'Roasted Sicilian Pistachio • Velvet Cold Foam',
    description: 'Bold double-chilled coffee crowned with nutty roasted pistachio cold foam and crushed salted pistachio dust.',
    imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=85',
  },
  {
    id: 'salted-caramel-frappe',
    name: 'Salted Caramel Frappé',
    category: 'frappe',
    categoryLabel: 'Frappé & Blend',
    price: 415,
    calories: 320,
    badge: 'SIGNATURE',
    notes: 'Sea Salt Caramel • Espresso Ice Blend',
    description: 'Micro-blended dark roast espresso, caramelized cane sugar, and flaky Maldon sea salt topped with whipped crema.',
    imageUrl: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=700&q=85',
  },
  {
    id: 'brown-sugar-oat-shaken',
    name: 'Brown Sugar Oat Shaken Espresso',
    category: 'cream-latte',
    categoryLabel: 'Cream & Latte',
    price: 380,
    calories: 170,
    badge: 'BARISTA PICK',
    notes: 'Demerara Sugar • Ceylon Cinnamon • Oat Milk',
    description: 'Double ristretto shots hard-shaken over crystal ice with dark brown sugar and cinnamon, finished with creamy oat milk.',
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=85',
  },
  {
    id: 'mocha-crunch-iced',
    name: 'Mocha Crunch Iced Coffee',
    category: 'frappe',
    categoryLabel: 'Frappé & Blend',
    price: 395,
    calories: 290,
    notes: '70% Dark Ganache • Roasted Cacao Nibs',
    description: 'Rich bittersweet chocolate reduction swirled into chilled espresso with crunchy caramelized cacao nib topping.',
    imageUrl: 'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&w=700&q=85',
  },
  {
    id: 'toasted-coconut-cold-brew',
    name: 'Toasted Coconut Cold Brew',
    category: 'cold-brew',
    categoryLabel: 'Cold Brew',
    price: 370,
    calories: 160,
    notes: 'Charred Coconut • Palm Nectar • Crisp Steep',
    description: 'Smooth low-acid cold brew infused with toasted coconut essence and a light ribbon of coconut sweet cream.',
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=85',
  },
  {
    id: 'lavender-honey-latte',
    name: 'Lavender Honey Iced Latte',
    category: 'cream-latte',
    categoryLabel: 'Cream & Latte',
    price: 390,
    calories: 195,
    notes: 'Wildflower Honey • Culinary French Lavender',
    description: 'Floral culinary lavender steeped in warm wildflower honey, layered with chilled milk and double espresso.',
    imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=700&q=85',
  },
  {
    id: 'cinnamon-dolce-iced',
    name: 'Cinnamon Dolce Iced Coffee',
    category: 'cream-latte',
    categoryLabel: 'Cream & Latte',
    price: 360,
    calories: 185,
    notes: 'Spiced Brown Butter • Sweet Cinnamon Crema',
    description: 'Chilled artisan coffee layered with spiced cinnamon syrup, velvety milk, and dusted cinnamon sugar.',
    imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=700&q=85',
  },
  {
    id: 'maple-pecan-latte',
    name: 'Maple Pecan Iced Latte',
    category: 'frappe',
    categoryLabel: 'Frappé & Blend',
    price: 400,
    calories: 245,
    notes: 'Grade-A Amber Maple • Buttered Pecan Praline',
    description: 'Pure dark maple syrup and roasted pecan praline blended with bold espresso over crystal ice.',
    imageUrl: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=700&q=85',
  },
  {
    id: 'cardamom-spice-cold-brew',
    name: 'Cardamom Spice Cold Brew',
    category: 'cold-brew',
    categoryLabel: 'Cold Brew',
    price: 375,
    calories: 130,
    badge: 'CRAFT RESERVE',
    notes: 'Crushed Green Cardamom • Citrus Zest Steep',
    description: 'Coarse-ground single-origin beans cold-steeped with crushed green cardamom pods and subtle orange peel.',
    imageUrl: 'https://images.unsplash.com/photo-1553909489-cd47e0907980?auto=format&fit=crop&w=700&q=85',
  },
];
