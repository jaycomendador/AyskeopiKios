import React from 'react';
import { BrandLogo } from './BrandLogo';
import { OrderModeSwitch } from './OrderModeSwitch';
import { CoffeeImage } from './CoffeeImage';
import { ArrowRightIcon, StarIcon } from './Icons';
import { OrderType } from '../types/kiosk';

interface AttractScreenProps {
  orderType: OrderType;
  onSelectOrderType: (type: OrderType) => void;
  onStartOrdering: (initialCategory?: 'all' | 'cold-brew') => void;
  onOpenBaristaDashboard: () => void;
  activeOrderCount: number;
}

export const AttractScreen: React.FC<AttractScreenProps> = ({
  orderType,
  onSelectOrderType,
  onStartOrdering,
  onOpenBaristaDashboard,
  activeOrderCount,
}) => {
  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-[#11100E] text-[#F4F1EA] select-none overflow-x-hidden">
      {/* Slim Top Navigation Bar */}
      <header className="h-16 px-4 sm:px-8 border-b border-[#24211D] bg-[#141311] flex items-center justify-between gap-2 sm:gap-4 flex-shrink-0">
        <BrandLogo compactMobile />
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={onOpenBaristaDashboard}
            className="btn-secondary px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 sm:gap-2 cursor-pointer min-h-[36px] sm:min-h-[40px]"
          >
            <span>Barista</span>
            {activeOrderCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-[#2A241A] border border-[#C9A86A]/45 font-mono text-[11px] font-semibold text-[#E7CFA0] tabular-nums leading-none">
                {activeOrderCount}
              </span>
            )}
          </button>
          <OrderModeSwitch value={orderType} onChange={onSelectOrderType} />
        </div>
      </header>

      {/* Single Unified Hero Card Stage */}
      <main
        className="flex-1 flex items-center justify-center px-4 sm:px-8 py-4 sm:py-6 xl:py-8 relative"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 68% 58% at 50% 44%, rgba(212, 180, 117, 0.07), transparent 72%)',
        }}
      >
        <section
          aria-label="Welcome to AYSKEOPI Self-Order Kiosk"
          className="kiosk-card animate-hero-settle w-full max-w-5xl rounded-2xl sm:rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Editorial Copy & Primary Actions */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-9 2xl:p-12 flex flex-col justify-between gap-6 lg:gap-8">
            <div>
              <h1 className="font-display text-4xl sm:text-5xl 2xl:text-[56px] font-bold leading-[1.03] tracking-[-0.03em] text-[#F4F1EA] text-balance">
                Good ice.
                <span className="block text-[#DFC287]">Great days.</span>
              </h1>

              <p className="mt-4 sm:mt-5 text-sm sm:text-base text-[#A8A296] leading-relaxed max-w-[44ch] text-pretty">
                Eighteen-hour single-origin cold brew, house cream lattes, and espresso blends—poured
                to order over slow-melt crystal ice.
              </p>

              <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onStartOrdering('all')}
                  className="btn-gold px-7 py-3.5 rounded-xl text-sm font-bold tracking-[0.03em] inline-flex items-center justify-center gap-2.5 cursor-pointer min-h-[48px]"
                >
                  <span>Start Ordering</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onStartOrdering('cold-brew')}
                  className="btn-secondary px-6 py-3.5 rounded-xl text-sm font-semibold tracking-[0.01em] inline-flex items-center justify-center cursor-pointer min-h-[48px]"
                >
                  Cold Brew Menu
                </button>
              </div>
            </div>

            {/* Grounded Specification Strip */}
            <dl className="pt-5 sm:pt-6 border-t border-[#26231F] grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
              <div>
                <dt className="text-xs font-medium text-[#9A9488]">Guest Rating</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#F4F1EA] tabular-nums">
                  <StarIcon className="w-3.5 h-3.5 text-[#D4B475]" />
                  <span>4.9</span>
                  <span className="text-xs font-normal text-[#A8A296]">(3,200+)</span>
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-[#9A9488]">Cold Bar Menu</dt>
                <dd className="mt-1 text-sm font-semibold text-[#F4F1EA] tabular-nums">
                  10 crafted drinks
                </dd>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <dt className="text-xs font-medium text-[#9A9488]">Selected Service</dt>
                <dd className="mt-1 text-sm font-semibold text-[#E7CFA0]">
                  {orderType === 'DINE IN' ? 'Dine-In Tray' : 'Take-Out Carrier'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Integrated Featured Drink Photography */}
          <div className="lg:col-span-5 relative h-60 sm:h-72 lg:h-auto lg:min-h-[440px] xl:min-h-[480px] bg-[#141311] border-t lg:border-t-0 lg:border-l border-[#26231F] overflow-hidden group">
            <div className="w-full h-full lg:absolute lg:inset-0">
              <CoffeeImage
                src="https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=90"
                alt="Vanilla Bean Cold Brew poured over crystal ice with cream swirl"
                loading="eager"
                className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <div
              className="absolute inset-0 bg-gradient-to-t from-[#11100E]/95 via-[#11100E]/20 to-transparent pointer-events-none"
              aria-hidden="true"
            />

            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm sm:text-base font-semibold text-[#F4F1EA]">
                  Vanilla Bean Cold Brew
                </p>
                <p className="text-xs text-[#C7C0B3] mt-0.5">
                  Madagascar vanilla &bull; 18-hour steep
                </p>
              </div>
              <span className="font-mono text-sm font-semibold text-[#E7CFA0] tabular-nums flex-shrink-0">
                $5.45
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
