# AYSKEOPI — Self-Order Coffee Kiosk (React + TypeScript + Tailwind CSS)

A responsive, matte-obsidian & brushed-gold self-order iced coffee kiosk application built with **React 18**, **TypeScript**, and **Tailwind CSS**, featuring a fullscreen interactive landing stage, searchable cold bar ordering terminal, drink customizer, and pickup queue receipt.

## Project Structure

```text
ayskeopi/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.tsx
    ├── index.css
    ├── App.tsx
    ├── types/
    │   └── kiosk.ts
    ├── data/
    │   └── menuData.ts
    └── components/
        ├── AttractScreen.tsx
        ├── BrandLogo.tsx
        ├── CoffeeCard.tsx
        ├── CoffeeImage.tsx
        ├── CustomizerModal.tsx
        ├── FullscreenToggle.tsx
        ├── Icons.tsx
        ├── InteractiveCoffeeVisual.tsx
        ├── KioskTerminal.tsx
        ├── OrderModeSwitch.tsx
        ├── OrderTray.tsx
        └── ReceiptModal.tsx
```

## Quick Start

```bash
npm install
npm run dev
```

## Connect Supabase

1. Create a project at [supabase.com](https://supabase.com/) and wait for its database to finish provisioning.
2. In the Supabase dashboard, open **SQL Editor**, create a query, paste [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the orders table and enables realtime updates.
3. Open **Project Settings → API** (or **Connect**), copy the project URL and the publishable/anon public key. Do not use a `service_role` or secret key in this browser app.
4. Copy `.env.example` to `.env` in this `ayskeopi` folder and fill in the two values:

   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-key
   ```

5. Stop and restart the dev server (`npm run dev`). Vite reads environment variables at startup. Submit a test order, then check **Table Editor → orders**.
6. In Supabase **Authentication → Users**, create an account for each barista. Keep public sign-ups disabled so only accounts you create can access the queue.
7. Open `http://localhost:5173/#barista`, then sign in with a barista email and password. Orders and status changes sync across signed-in dashboard windows.

### Admin dashboard

After the first schema setup, an administrator can run `/#admin`. New Auth users receive the barista role automatically. To promote the administrator account, open Supabase **SQL Editor** and run this once with the admin's email:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'admin@example.com');
```

The admin screen manages the coffee menu, shows daily sales/popular drinks, records confirmed kiosk orders as cash sales, and keeps order history. The barista screen shows today's active order and has a Completed page; older unfinished orders leave today's view but remain in history. The schema converts existing demo USD order totals to PHP once at the December 7, 2026 reference rate of ₱64.06 per USD.

The SQL setup lets kiosk visitors submit an order and receive only its pickup number. Reading the order queue and changing order status require a signed-in Supabase account. Re-run `supabase/schema.sql` if you previously applied the earlier demo version so its public queue policies are replaced. Without `.env` credentials, the kiosk falls back to browser local storage and the barista dashboard asks you to connect Supabase. The anon/publishable key is intended to be public; never put a service-role or secret key in `.env` for this frontend.
