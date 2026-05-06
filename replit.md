# Sanie Digital — Subscription Tracker & Shop

A personal subscription tracker and digital shop for selling SuperGrok, CapCut, and ChatGPT subscriptions.

## Stack
- React 19 + Vite 8
- Tailwind CSS v4
- react-router-dom
- lucide-react (icons)
- date-fns (date utilities)
- recharts (charts)
- @supabase/supabase-js (cloud database)

## Routes
- `/` — Shop (public storefront)
- `/admin` — Admin dashboard (password-gated)
- `/warranty` — Warranty/report form
- `/report` — Report a problem form

## Features
- Add/edit/delete customers with username, platform (Discord/Telegram), product, expiry, pricing
- Auto status: Active / Expiring Soon (≤7 days) / Expired
- Dashboard stats + restock panel
- Monthly sales bar chart (last 6 months)
- Sales by date range report
- Profit tracker with revenue/cost/profit per product by date range
- Click-to-view customer detail modal
- Currency: Philippine Peso (₱)
- Dark mode support
- Fully responsive (mobile-first)

## Database
- **Supabase** (PostgreSQL cloud)
- Table: `customers`
- Secrets: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- Row Level Security enabled with open policy (admin-gated at app level)

## Admin
- Password: stored in `Login.jsx` (sessionStorage key: `subtrack_auth`)
- Telegram bot: SanieSeller_bot (notifications)

## Deploy
- `npm run build` → `dist/` folder
- `netlify.toml` handles SPA redirects
- Secrets must be set in deployment environment

## Dev
- `npm run dev` — starts on port 5000
