---
name: "HaatNexus Design System"
description: "A warm, trustworthy community marketplace design system pairing deep teal and warm amber on soft off-white surfaces with clean geometric-humanist sans-serif typography."
---

## Overview

HaatNexus is a trusted community marketplace for buying and selling pre-owned goods. The visual identity is built to feel like a reliable local neighborhood market rather than a generic corporate dashboard: **deep teal** anchors trust, verification, and primary actions; **warm amber** highlights community warmth, featured deals, and attention states; and **soft warm off-white** surfaces keep browsing relaxed, approachable, and effortless for first-time buyers and sellers.

The design style blends **Modern Editorial Clarity** with **Tactile Marketplace Warmth**: generous whitespace, crisp 1px structural borders, subtle ambient elevation on interactive cards, and clear typographic hierarchy so product photos, prices, condition badges, and seller trust signals remain the hero.

## Colors

The palette pairs a **Deep Teal** primary (`#004345` / `#0F5C5E`) with a **Warm Amber** accent (`#D97706`) over a **Soft Warm Off-White** canvas (`#FBF9F6`) and **Dark Slate** ink (`#1E293B`). Every foreground/background pair meets WCAG AA contrast (>= 4.5:1 for text, >= 3:1 for UI controls).

- **Primary (Deep Teal):** Anchors primary CTAs, active navigation states, verified seller badges, and brand identity.
- **Secondary & Accent (Warm Amber):** Used sparingly for featured badges, seller highlights, star ratings, and warm promotional accents.
- **Background & Surface Tiers:** Warm off-white canvas (`#FBF9F6`) with pure white (`#FFFFFF`) elevated cards and warm stone containers (`#F5F3F0`, `#EFEEEB`) to separate sections without heavy shadows.
- **Text & Borders:** Dark slate (`#1E293B`) for primary copy, muted slate (`#475569`) for secondary metadata, and soft warm-gray borders (`#CBD5E1` / `#E2E8F0`).
- **Semantic Status:** Dedicated accessible pairs for marketplace lifecycle states (`pending`, `active`, `approved`, `rejected`, `sold`, `paid`, `failed`, `refunded`).

```yaml
colors:
  primary: "#004345"
  on-primary: "#FFFFFF"
  primary-container: "#0F5C5E"
  on-primary-container: "#FFFFFF"
  primary-tint: "#E6F2F2"
  on-primary-tint: "#003738"

  secondary: "#904D00"
  on-secondary: "#FFFFFF"
  secondary-container: "#FEF3C7"
  on-secondary-container: "#78350F"

  accent: "#D97706"
  on-accent: "#2A2A2A"

  background: "#FBF9F6"
  on-background: "#1E293B"

  surface: "#FBF9F6"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F5F3F0"
  surface-container: "#EFEEEB"
  surface-container-high: "#E6E4DF"
  on-surface: "#1E293B"
  on-surface-variant: "#475569"

  outline: "#64748B"
  outline-variant: "#CBD5E1"
  border-subtle: "#E2E8F0"

  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"

  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"

  error: "#B91C1C"
  on-error: "#FFFFFF"
  error-container: "#FEE2E2"
  on-error-container: "#7F1D1D"

  info: "#0369A1"
  on-info: "#FFFFFF"
  info-container: "#E0F2FE"
  on-info-container: "#0C4A6E"
```

## Typography

HaatNexus uses a clean, modern sans-serif pairing: **Alata** for headings and brand wordmarks—bringing friendly geometric character—and **Instrument Sans** for body copy, form labels, and dense marketplace metadata. **Spline Sans Mono** is reserved for order IDs, transaction references, and tabular price figures.

Every display and headline level larger than `32px` defines an explicit `-mobile` counterpart (`<= 32px`) so headings scale cleanly on small screens.

```yaml
typography:
  display-lg:
    fontFamily: "Alata"
    fontSize: 44px
    fontWeight: 400
    lineHeight: 52px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alata"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alata"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Alata"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Alata"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a **12-column responsive grid** capped at `1280px` on desktop (`24px` page margins, `24px` column gutters) and a **4-column fluid grid** on mobile (`16px` page margins, `12px` gutters). A strict `4px` base unit (`8px` primary rhythm) keeps card padding, form spacing, and section gaps aligned.

- **Component internal spacing:** `8px` to `16px` (`gutter-sm`, `gutter-md`).
- **Card & panel padding:** `16px` to `24px` (`gutter-md`, `gutter-lg`).
- **Section rhythm:** `32px` to `48px` (`gutter-xl`, `section`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

HaatNexus relies on **tonal surface layering** and **crisp 1px borders** (`border-subtle` / `outline-variant`) rather than heavy drop shadows.

- **Resting cards & tables:** Pure white (`surface-container-lowest`) over warm off-white (`background`), framed by a `1px solid #E2E8F0` border and an understated ambient shadow (`0 1px 3px rgba(15, 92, 94, 0.06)`).
- **Hover / interactive lift:** Subtle elevation increase (`0 8px 20px -4px rgba(15, 92, 94, 0.10)`) paired with a `primary` or `outline` border shift.
- **Overlays (dialogs, dropdowns, toasts, tooltips):** Elevated white surface with a soft diffused shadow (`0 16px 32px -8px rgba(30, 41, 59, 0.14)`) and a `rgba(30, 41, 59, 0.45)` backdrop scrim for modals.

## Shapes

Corner radii are friendly, approachable, and consistent across all marketplace surfaces—never razor-sharp and never overly bubbly.

- **Inputs, checkboxes, and small buttons:** `8px` (`DEFAULT`)
- **Cards, modals, and tables:** `12px` (`md`) to `16px` (`lg`)
- **Status badges, pills, and avatars:** `9999px` (`full`)

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, reassuring, and purposeful—never flashy or distracting. Interactive state changes (buttons, switches, checkboxes) respond within `120ms`, while dialogs, dropdowns, and toasts enter with a gentle `220ms` deceleration curve. All transitions respect `prefers-reduced-motion` and animate only `transform` and `opacity`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, clear, and neighborly—like a helpful local market host. Avoid robotic error codes or corporate jargon ("Your listing is under review" instead of "Entity status: PENDING_MODERATION").
- **Capitalisation:** Sentence case for headings, form labels, navigation links, and buttons ("Start selling", "Browse listings", "Mark as delivered").
- **Terminology:** Use **Listing** (not "Post" or "Ad"), **Seller** (not "Vendor" or "Merchant"), **Buyer** (not "Customer"), **Verified Seller** (for `approved` sellers), and **Order** (not "Invoice").
- **Button labels:** Action-oriented verb phrases naming the outcome ("Publish listing", "Approve seller", "Confirm payment").
- **Empty, loading, and error states:** Pair plain-language explanations with a clear next action ("No listings match your filters — Clear filters to see all items").
- **Numbers & currency:** Format prices with clear currency prefixes and tabular numerals (`$240` or `৳24,500`), and use relative timestamps for recent activity ("2 hours ago").

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Toast** → `@components/toast.html` — `toast-success`
