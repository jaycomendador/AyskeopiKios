import React from 'react';

interface IconProps {
  className?: string;
}

export const ArrowRightIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M4.5 10h11" />
    <path d="M10.5 5l5 5-5 5" />
  </svg>
);

export const ArrowLeftIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M15.5 10h-11" />
    <path d="M9.5 5l-5 5 5 5" />
  </svg>
);

export const UserIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <circle cx="10" cy="6.5" r="3" />
    <path d="M4.5 17a5.5 5.5 0 0111 0" />
  </svg>
);

export const EyeIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M2.5 10s2.7-5 7.5-5 7.5 5 7.5 5-2.7 5-7.5 5-7.5-5-7.5-5z" />
    <circle cx="10" cy="10" r="2" />
  </svg>
);

export const EyeOffIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3 3l14 14M8.6 5.2A7.4 7.4 0 0110 5c4.8 0 7.5 5 7.5 5a11 11 0 01-2.2 2.8M5.3 5.4A12.2 12.2 0 002.5 10s2.7 5 7.5 5c.8 0 1.5-.1 2.1-.4" />
    <path d="M8.6 8.6a2 2 0 002.8 2.8" />
  </svg>
);

export const StarIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
    <path d="M10 2.3l2.28 4.62 5.1.74-3.69 3.6.87 5.08L10 13.94l-4.56 2.4.87-5.08-3.69-3.6 5.1-.74L10 2.3z" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" className={className} aria-hidden="true">
    <path d="M10 4.5v11" />
    <path d="M4.5 10h11" />
  </svg>
);

export const MinusIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" className={className} aria-hidden="true">
    <path d="M4.5 10h11" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className={className} aria-hidden="true">
    <path d="M5.5 5.5l9 9" />
    <path d="M14.5 5.5l-9 9" />
  </svg>
);

export const SlidersIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3.5 6h7" />
    <path d="M14.5 6h2" />
    <circle cx="12.5" cy="6" r="2" />
    <path d="M3.5 14h2" />
    <path d="M9.5 14h7" />
    <circle cx="7.5" cy="14" r="2" />
  </svg>
);

export const SearchIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <circle cx="8.75" cy="8.75" r="5" />
    <path d="M12.5 12.5l4 4" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M4.5 10.5l3.5 3.5 7.5-8" />
  </svg>
);

export const TrayIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M5.5 6.5h9l-1 10h-7l-1-10z" />
    <path d="M7.5 6.5V5a2.5 2.5 0 015 0v1.5" />
  </svg>
);

export const FullscreenIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M7 3.5H3.5V7M13 3.5h3.5V7M16.5 13v3.5H13M7 16.5H3.5V13" />
  </svg>
);

export const ExitFullscreenIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3.5 7h3.5V3.5M16.5 7H13V3.5M13 16.5V13h3.5M3.5 13H7v3.5" />
  </svg>
);

export const TrashIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M4 5.5h12" />
    <path d="M8 5.5V4h4v1.5" />
    <path d="M6.2 5.5l.7 10.5h6.2l.7-10.5" />
  </svg>
);

export const ColdBrewCupIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M5.5 6.5h9l-1 9.5a1.5 1.5 0 01-1.5 1.35H8A1.5 1.5 0 016.5 16l-1-9.5z" />
    <path d="M4.5 6.5h11" />
    <path d="M11.5 6.5l1.2-3.5h2" />
  </svg>
);
