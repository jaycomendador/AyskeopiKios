import React from 'react';
import { CoffeeItem, OrderType } from '../types/kiosk';
import { BrandLogo } from './BrandLogo';
import { OrderModeSwitch } from './OrderModeSwitch';
import { FullscreenToggle } from './FullscreenToggle';
import { InteractiveCoffeeVisual } from './InteractiveCoffeeVisual';
import { CoffeeImage } from './CoffeeImage';
import { ArrowRightIcon, ColdBrewCupIcon, UserIcon } from './Icons';
import { formatCurrency } from '../lib/currency';

interface AttractScreenProps {
  coffees: CoffeeItem[];
  orderType: OrderType;
  onSelectOrderType: (type: OrderType) => void;
  onStartOrdering: (initialCategory?: 'all' | 'cold-brew', selectedCoffee?: CoffeeItem | null) => void;
  onOpenBarista: () => void;
}

const CAFE_ATMOSPHERE_BG =
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1800&q=85';

const FEATURED_POUR_IDS = [
  'vanilla-bean-cold-brew',
  'pistachio-cream-iced',
  'brown-sugar-oat-shaken',
];

export const AttractScreen: React.FC<AttractScreenProps> = ({
  orderType,
  coffees,
  onSelectOrderType,
  onStartOrdering,
  onOpenBarista,
}) => {
  const featuredPours = FEATURED_POUR_IDS.map((id) =>
    coffees.find((item) => item.id === id)
  ).filter((item): item is CoffeeItem => Boolean(item));

  const heroDrink = featuredPours[0] ?? coffees[0];

  return (
    <div className="relative h-full w-full flex flex-col bg-[#14100D] text-[#F7F1E7] select-none overflow-hidden">
      {/* Warm Atmospheric Espresso Shop Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <img
          src={CAFE_ATMOSPHERE_BG}
          alt=""
          className="h-full w-full object-cover object-center opacity-20 scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(108deg, rgba(20, 16, 13, 0.97) 0%, rgba(20, 16, 13, 0.88) 44%, rgba(28, 21, 16, 0.74) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 70% at 70% 44%, rgba(212, 166, 98, 0.10), transparent 68%)',
          }}
        />
      </div>

      {/* Top Café Bar Header */}
      <header className="relative z-20 min-h-16 px-3 sm:px-8 lg:px-12 border-b border-[#E7CFA0]/10 bg-[#14100D]/80 backdrop-blur-md flex items-center justify-between gap-2 sm:gap-3 flex-shrink-0">
        <BrandLogo compactMobile />

        <div className="hidden md:flex items-center gap-3 text-xs text-[#C8BCAE]">
          <span>18h Cold Steep</span>
          <span className="w-1 h-1 rounded-full bg-[#D4B475]/60" aria-hidden="true" />
          <span>Single-Origin Espresso</span>
          <span className="w-1 h-1 rounded-full bg-[#D4B475]/60" aria-hidden="true" />
          <span>Crystal Block Ice</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <FullscreenToggle />
          <OrderModeSwitch value={orderType} onChange={onSelectOrderType} />
        </div>
      </header>

      {/* Editorial Landing Stage */}
      <main className="kiosk-landing-main relative z-10 flex-1 min-h-0 w-full grid grid-cols-1 lg:grid-cols-12 items-start px-4 min-[375px]:px-5 sm:px-10 lg:px-12 xl:px-20 py-3 sm:py-6 lg:py-10 gap-6 lg:gap-10 overflow-hidden">
        {/* Left Editorial Column */}
        <section
          aria-label="Welcome to AYSKEOPI Cold Bar"
          className="lg:col-span-8 xl:col-span-7 flex min-h-0 flex-col justify-center max-w-2xl w-full mx-auto lg:mx-0"
        >
          <div className="animate-hero-settle">
            {/* Kicker / Eyebrow */}
            <div className="inline-flex items-center gap-2 mb-3 sm:mb-4">
              <span className="w-1 h-1 rounded-full bg-[#D4B475]/60" aria-hidden="true" />
              <span className="font-display text-[10px] sm:text-xs uppercase tracking-[0.18em] text-[#D4B475]/90">
                AYSKEOPI Cold Bar &bull; 18-Hour Steep
              </span>
            </div>

            {/* Hero Headline */}
            <h1 className="kiosk-landing-title font-serifDisplay text-[2.5rem] min-[375px]:text-4xl sm:text-5xl xl:text-[64px] font-normal leading-[1.02] tracking-[-0.025em] text-[#F7F1E7] text-balance">
              Good ice,
              <br />
              <span className="block italic text-[#D4B475]">great days.</span>
            </h1>

            {/* Hero Subhead */}
            <p className="mt-4 sm:mt-5 text-xs min-[375px]:text-sm sm:text-base text-[#C8BCAE] leading-relaxed max-w-[46ch] text-pretty">
              Single-origin beans steeped eighteen hours over crystal ice, layered with house
              cream and Madagascar vanilla—crafted fresh at the cold bar.
            </p>

            {/* Primary & Secondary Pill CTAs */}
            <div className="mt-5 sm:mt-7 flex flex-row flex-wrap items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => onStartOrdering('all')}
                className="btn-gold flex-1 min-w-[140px] px-3 min-[375px]:px-5 sm:px-8 py-3 sm:py-3.5 rounded-full text-xs min-[375px]:text-sm font-bold tracking-[0.02em] inline-flex items-center justify-center gap-2 cursor-pointer min-h-[46px] sm:min-h-[50px]"
              >
                <span className="min-[420px]:hidden">Order Menu</span>
                <span className="hidden min-[420px]:inline">Order Full Menu</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onStartOrdering('cold-brew')}
                className="btn-secondary flex-1 min-w-[130px] px-3 min-[375px]:px-4 sm:px-7 py-3 sm:py-3.5 rounded-full text-xs min-[375px]:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer min-h-[46px] sm:min-h-[50px] bg-[#1E1813]/80"
              >
                <ColdBrewCupIcon className="w-4 h-4 text-[#E2C185]" />
                <span>Cold Brews</span>
              </button>
            </div>

            {/* Staff / Admin Links */}
            <div className="mt-5 sm:mt-7 flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-t border-[#E7CFA0]/12 pt-4 sm:pt-5">
              <div>
                <p className="text-sm font-semibold text-[#F0E4D1]">Staff access</p>
                <p className="mt-0.5 text-xs text-[#B8AB9B]">Sign in to open a dashboard.</p>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <a
                  href="#barista"
                  onClick={(event) => {
                    event.preventDefault();
                    onOpenBarista();
                  }}
                  className="btn-secondary inline-flex min-h-[46px] sm:min-h-[50px] items-center justify-center gap-2 rounded-full px-5 sm:px-6 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4B475]"
                >
                  <UserIcon className="h-4 w-4" />
                  Login
                </a>
              </div>
            </div>

            {/* Featured Drinks */}
            <div className="kiosk-landing-featured mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-[#E7CFA0]/12">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 mb-3 sm:mb-4">
                <h2 className="text-xs font-semibold text-[#D3C7B8] uppercase tracking-[0.12em]">
                  Today&apos;s Bar Favorites
                </h2>
                <span className="text-xs text-[#A89C8E]">Tap a pour to customize</span>
              </div>

              <div className="space-y-2">
                {featuredPours.map((drink) => (
                  <button
                    key={drink.id}
                    type="button"
                    onClick={() => onStartOrdering('all', drink)}
                    className="w-full rounded-xl border border-[#E7CFA0]/12 bg-[#1B1511]/70 hover:bg-[#241C16]/90 hover:border-[#D4B475]/50 px-3 py-2 sm:px-3.5 sm:py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg overflow-hidden border border-[#E7CFA0]/15 flex-shrink-0">
                        <CoffeeImage src={drink.imageUrl} alt={drink.name} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-[#F7F1E7] truncate">
                          {drink.name}
                        </p>
                        <p className="text-[11px] text-[#B8AB9B] truncate">{drink.notes}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="font-mono text-xs font-semibold text-[#D4B475] tabular-nums">
                        {formatCurrency(drink.price)}
                      </span>
                      <ArrowRightIcon className="w-3.5 h-3.5 text-[#A89C8E] transition-transform group-hover:translate-x-0.5 group-hover:text-[#D4B475]" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Right Editorial Coffee Showcase */}
        <section
          aria-label="Featured coffee showcase"
          className="kiosk-landing-showcase hidden lg:flex lg:col-span-4 xl:col-span-5 min-h-0 items-center justify-center"
        >
          <InteractiveCoffeeVisual
            featuredCoffee={heroDrink}
            onSelectFeatured={(drink) => onStartOrdering('all', drink)}
            className="w-full max-w-[340px] sm:max-w-[380px]"
          />
        </section>
      </main>
    </div>
  );
};
