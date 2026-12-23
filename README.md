# HaatNexus — Web App

Frontend web application for **HaatNexus**, a community buy & sell marketplace for pre-owned goods, built with Next.js App Router, shadcn/ui, Tailwind CSS, and BetterAuth.

## Purpose

Provides the public marketplace experience (home, browse/search listings, categories, listing details, AI assistant chat) and role-protected dashboards for buyers (`user`), approved sellers (`seller`), and admins (`admin`), including Stripe (USD) and SSLCommerz (BDT) checkout and PDF receipt downloads.

## Live URL

- **Web App:** [https://haatnexus-web.vercel.app](https://haatnexus-web.vercel.app)
- **API:** [https://haatnexus-api.vercel.app](https://haatnexus-api.vercel.app)

## Key Features

- Responsive public storefront with featured listings, category browsing, URL-synced search/filters/sorting/pagination, and listing details with seller reviews
- Authentication powered by BetterAuth (MongoDB adapter + JWT plugin) with email/password and optional Google login
- Role-protected dashboards for Buyer, Seller (with pending/rejected status flow), and Admin
- Seller listing management (create/edit/delete with multi-image upload via server proxy and automatic client-side compression for up to 5 MB images)
- Buyer checkout with payment method choice: **Stripe (USD)** with server-quoted conversion or **SSLCommerz (BDT)** for local cards and MFS
- Order timeline, delivery/shipping actions, review dialog, wishlist, gateway-aware payment result verification, and PDF receipt download
- Admin analytics charts, user/seller moderation, listing approval & featured pin management, category CRUD, orders, gateway-aware refunds, high-risk SSLCommerz review (`Approve` / `Refund` / `Check Refund Status`), and review moderation
- Shared notifications bell and `/dashboard/notifications` center across all roles
- Floating **HaatNexus Assistant** chat panel on public routes

## Test Credentials
> **Note:** enter the email and password exactly as shown in the table.


| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@haatnexus.com` | `Admin@haatnexus.com` |
| Seller (approved) | `Seller@haatnexus.com` | `Seller@haatnexus.com` |
| Buyer | `Buyer@haatnexus.com` | `Buyer@haatnexus.com` |

## npm Packages Used

**Dependencies:**
- `next`, `react`, `react-dom` — Next.js App Router framework
- `better-auth`, `@better-auth/mongo-adapter`, `mongodb` — Authentication & MongoDB session storage
- `@base-ui/react`, `@shadcn/react`, `shadcn`, `class-variance-authority`, `cn`, `tw-animate-css` — shadcn/ui component stack & styling helpers
- `lucide-react` — UI icons
- `motion` — Subtle animations
- `recharts` — Dashboard charts (via shadcn chart)
- `sonner` — Toast notifications
- `next-themes` — Theme provider
- `date-fns`, `react-day-picker`, `cmdk`, `embla-carousel-react`, `input-otp`, `react-resizable-panels`, `shiki` — Supporting UI utilities

**DevDependencies:**
- `@tailwindcss/postcss`, `tailwindcss`
- `@types/node`, `@types/react`, `@types/react-dom`
- `eslint`, `eslint-config-next`
- `prettier`, `prettier-plugin-tailwindcss`
- `typescript`

## Environment Variables

Copy `.env.example` to `.env.local` (or `.env`) and fill in values (never commit `.env*` files):

- `MONGODB_URI` (server-only)
- `BETTER_AUTH_SECRET` (server-only)
- `BETTER_AUTH_URL`
- `NEXT_PUBLIC_API_URL`
- `GOOGLE_CLIENT_ID` (optional)
- `GOOGLE_CLIENT_SECRET` (optional)

## How to Run Locally

```bash
npm install
cp .env.example .env.local
# Fill in all required values in .env.local

npm run dev
```

Open `http://localhost:3000`.

### Useful Scripts

- `npm run typecheck` — Run TypeScript type check
- `npm run build` — Build production bundle
- `npm start` — Start production server
- `npm run lint` — Run ESLint
- `npm run format` — Format `.ts`/`.tsx` files with Prettier
