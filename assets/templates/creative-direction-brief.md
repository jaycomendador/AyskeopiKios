# Creative Direction Brief — AYSKEOPI Landing Page Redesign

## Project
AYSKEOPI — Self-Order Cold Brew Bar Kiosk (React + TypeScript + Tailwind + Vite)

## Mode / Intensity
`redesign` — landing page (`AttractScreen`) only. All kiosk terminal, barista, and admin flows preserved unchanged. Intensity: **editorial premium** — moody, unhurried, type-led.

## Scope
Redesign the attract/landing screen only. Preserve all existing props, API contracts, routes (`#menu`, `#barista`, `#admin`), Supabase integration, localStorage orders, and content (menu data, images, copy). No new pages, features, or content added without approval.

## Research Principles (from live-site review)
- Dark luxury / obsidian canvas + warm gold accents reserved for CTAs, prices, and brand moments only (never backgrounds).
- Type-led hero: oversized serif (Bona Nova) for headlines, clean sans (Manrope/Bricolage Grotesque) for utility.
- Generous negative space; minimal UI noise; no perpetual animation.
- Refined geometry: lg radius (~1rem), subtle borders, backdrop-blur header.
- Kiosk constraints: 44px+ touch targets, landscape/centered composition, linear flow with clear escapes, reduced-motion safe.
- Source: NOIR Coffee, Artisan Brews, Broven, Drip (espresso), Truebird kiosk, Costa kiosk, MGD Kiln & Crumb editorial templates.

## Design Decision Record
| Decision | Choice | Rejected Alternative | Rationale |
|---|---|---|---|
| Dominant style | Human Editorial / Dark Luxury | Kinetic Maximalism | Kiosk users are in motion; calm, scannable UI beats spectacle. |
| Supporting style | Swiss (grid discipline) | Bento | Swiss grid suits editorial type hierarchy; bento would fragment the cold-bar narrative. |
| Typography | Bona Nova (serif) headlines + Manrope (sans) body | All-sans | Serif establishes café heritage/craft; matches existing font stack. |
| Accent color | Gold (#D4B475) for CTAs/prices only | Gradient mesh | Gradient would dilute brand; gold alone reads premium on obsidian. |
| Motion | Hero settle + subtle parallax | Continuous tilt/parallax | Perpetual motion competes with ordering; settle is a single arrival moment. |
| Layout | 12-col editorial, max-width container | Full-bleed cards | Container gives type room to breathe on wide kiosk screens. |

## Creative Brief
- **Concept sentence:** AYSKEOPI's landing page reads like a cold brew bar after dark — obsidian-dark, gold-accented, type-led, with unhurried confidence that invites the customer to order without hurry.
- **3 visual adjectives:** Moody, Editorial, Refined
- **Brand motif:** Crystal ice geometry (from logo), 18-hour steep time, cold-bar craft
- **Grid:** 12-column editorial grid, generous gutters, max-width `xl` container
- **Type roles:** Bona Nova = hero/section heads/drink names; Bricolage Grotesque = brand + uppercase labels; Manrope = body/descriptions; JetBrains Mono = prices/totals
- **Color roles:** Canvas `#14100D`, Surface `#1B1511`, InkPrimary `#F7F1E7`, GoldPrimary `#D4B475` (CTAs/prices/badges only)
- **Component treatments:** Refined geometry, subtle 1px borders, backdrop-blur header, no box-shadow overuse
- **Motion signature:** `heroSettle` on load (460ms), gentle image parallax on hover, subtle card lift, `prefers-reduced-motion` safe
- **Mobile interpretation:** Single column, featured drinks stack vertically, hero image below text, condensed header
- **One memorable moment:** Hero headline "Good ice, great days." with italic gold "great days." — preserved and elevated

## Acceptance Criteria
1. Hero headline + subhead + CTAs remain functionally identical (same `onStartOrdering` hooks).
2. Featured drinks list retains tap-to-customize behavior.
3. Barista/Admin sign-in links unchanged.
4. Order type switch and fullscreen toggle unchanged.
5. All existing responsive breakpoints (`min-[375px]`, `sm`, `lg`, `xl`) preserved or improved.
6. `prefers-reduced-motion: reduce` disables all animation.
7. WCAG 2.2 AA contrast maintained (gold on dark ≥ 4.5:1, white on dark ≥ 7:1).
8. Build passes (`npm run build`) and TypeScript compiles (`tsc --noEmit`).
