# Seatwise — Classroom Seating Chart Builder

A SaaS web app for teachers: drag desks around a canvas to match the real
classroom, type student names right on the seats, save unlimited charts, and
export/print them on a paid plan.

**Stack:** Next.js (App Router) · Tailwind CSS · Supabase (Postgres + Auth) · Stripe · Vercel

## Feature overview

- **Canvas editor** — drag-and-drop single desks and 4-seat group tables with
  grid snapping; click any seat to type a name; Delete key removes the selected
  desk; autosave with a visible save indicator.
- **Presets** — rows, pairs, groups of 4, U-shape/horseshoe.
- **Charts** — unlimited saved charts per account (free), plus rename,
  duplicate, and delete from the dashboard.
- **Demo mode** — `/try` runs the full editor with localStorage, no account.
- **Auth** — Supabase email/password + magic link. Charts are protected by
  Postgres row-level security.
- **Payments** — Stripe Checkout for monthly/yearly subscriptions and a
  one-time lifetime purchase; Customer Portal for self-serve cancellation;
  webhook keeps `subscriptions` in sync.
- **Export (paid)** — clean PNG download and a print view (browser print → PDF).

## Free-tier boundary (decided)

Free accounts can **build and save unlimited charts**. Payment unlocks
**export and print**. Free-tier deterrents:

- a small watermark rendered on the canvas,
- pressing PrintScreen flashes the page black for ~1 second,
- opening the browser print dialog (Ctrl/Cmd+P) blanks the chart area.

> ⚠️ **Honest limitation:** browsers cannot detect OS-level screenshots.
> Snipping Tool, macOS ⇧⌘4, and phone cameras fire no browser event, so the
> flash only triggers for the PrintScreen key while the page has focus. Treat
> these as speed bumps, not protection — the real paid value is the clean,
> high-resolution, watermark-free export.

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run `supabase/migrations/0001_init.sql`.
3. Auth → Providers: make sure **Email** is enabled. (Magic links work out of
   the box; for production, configure your site URL under Auth → URL
   Configuration so email links redirect to your domain, and add
   `https://your-domain/auth/callback` to the redirect allow list.)
4. Copy the project URL, anon key, and service-role key into `.env.local`
   (see `.env.example`).

### 2. Stripe (test mode first)

1. Create three products/prices in the Stripe **test** dashboard:
   - Monthly subscription (recurring, monthly)
   - Yearly subscription (recurring, yearly)
   - Lifetime (one-time)
2. Put the three `price_...` IDs in `.env.local`.
3. Webhook: for local dev run
   `stripe listen --forward-to localhost:3000/api/stripe/webhook`
   and copy the printed `whsec_...` into `STRIPE_WEBHOOK_SECRET`.
   In production, add an endpoint at `https://your-domain/api/stripe/webhook`
   with events: `checkout.session.completed`,
   `customer.subscription.updated`, `customer.subscription.deleted`.
4. Enable the **Customer Portal** (Settings → Billing → Customer portal).
5. When everything works end-to-end in test mode, swap in live keys.

The prices shown on `/pricing` ($4 / $29 / $59) are display placeholders —
edit `app/pricing/page.tsx` to match whatever you actually charge in Stripe.

### 3. Run locally

```bash
cp .env.example .env.local   # fill in real values
npm install
npm run dev
```

### 4. Deploy (Vercel)

Import the repo in Vercel, set the same env vars (use your production URL for
`NEXT_PUBLIC_APP_URL`), and deploy. Point the Stripe production webhook at the
deployed URL.

## Data model

- `charts` — `id, user_id, name, layout_data (jsonb), created_at, updated_at`.
  `layout_data` is `{ desks: [{ id, kind: "desk"|"table", x, y, seats: string[] }] }`.
- `subscriptions` — `user_id (pk), stripe_customer_id, plan
  (monthly|yearly|lifetime), status, current_period_end`. Written only by the
  webhook via the service-role key; users can read their own row.

A user is "paid" when their row has a plan and status `active` or `trialing`
(`isPaidStatus` in `lib/types.ts`). Lifetime rows are never overwritten by
subscription events (guard in the webhook).

## Notes & known trade-offs

- Export gating is client-side. That's inherent: the chart data belongs to the
  user and renders in their browser, so a determined free user can always
  screenshot. The paid feature is convenience + quality, not DRM.
- Out of scope for MVP (per spec): school/admin accounts, CSV roster import,
  seat randomizer, multi-teacher collaboration.

## Project layout

```
app/
  page.tsx                 landing
  try/                     no-account demo editor (localStorage)
  login/                   email/password + magic link
  auth/callback/           Supabase OAuth/magic-link code exchange
  dashboard/               chart list: create / rename / duplicate / delete
  editor/[id]/             the seating chart editor (DB-backed)
  pricing/                 plans + checkout buttons
  api/stripe/checkout/     creates a Checkout session
  api/stripe/portal/       opens the Customer Portal
  api/stripe/webhook/      syncs subscription state
components/editor/         SeatingEditor, DeskItem, ScreenshotGuard
lib/                       types, presets, PNG export, Supabase/Stripe clients
supabase/migrations/       SQL schema + RLS policies
```
