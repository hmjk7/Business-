# TEMPO — Premium Watch Store

A polished, responsive watch-commerce demonstration for the Bangladesh market, built with React, TypeScript, Vite, Tailwind CSS, and Lucide icons. The TEMPO storefront uses a curated editorial visual identity and a single shared product/order model across customer and admin workflows.

## Editorial visual system

The storefront pairs Cormorant Garamond with Inter, using serif typography selectively for product names and editorial storytelling. The reference-led homepage uses a bright luxury composition: warm hero, demonstration-brand directory, six category showcases, five-column bestsellers, split gender campaigns, service benefits, readable Watch Stories dialogs, and a refined newsletter. Shared product cards retain large imagery, accessible wishlist/compare states, and working cart actions. `src/reference.css` is the final presentation layer, loaded after the existing responsive and editorial styles.

## Run locally

```bash
npm install
npm run dev
```

Production validation:

```bash
npm test
npm run build
npm run preview
```

## Demonstration access

- Storefront: `/`
- Customer account: `/account`
  - Email: `customer@tempo.demo`
  - Password: `demo123`
- Admin workspace: `/admin`
  - Email: `admin@tempo.demo`
  - Password: `tempo2026`

The customer login accepts any valid customer email and a password of six or more characters because this is explicitly a local demonstration. The reserved administrator email is accepted only through the dedicated `/admin` sign-in page. Passwords are neither authenticated nor stored. The admin role check is a UI demonstration only, not production authorization.

## Working functionality

- 28 realistic fictional-brand watches with locally stored photography and type-specific specifications.
- Global suggestions, full-text search, combined category/brand/price/gender/color/type/rating/stock filters, six sort modes, grid/list views, and progressive loading.
- Product galleries with image zoom and expansion, variants, stock-aware quantity selection, reviews, related products, and recently viewed history.
- Persistent wishlist, up-to-three-product comparison, and variation-aware cart.
- Coupon validation (`WELCOME10`, `TEMPO500`, and `TIMELESS15`), discount-safe shipping thresholds, and delivery calculations by division.
- Checkout validation, all major Bangladesh divisions/districts, saved addresses, unique persisted orders, stock updates, and printable order details.
- Demo sign-up/login/logout/reset, editable profile, address book, wishlist, and order history.
- Admin analytics, product CRUD and image upload, inventory, order statuses, customer records, reviews, taxonomy, coupons, homepage banners, delivery settings, and full demo reset.
- **Security:** replace the administrator email/password after verifying the current password. The previous credential pair is removed for admin sign-in, and only the new pair works after logout.
- **Brand & Media:** edit website name, browser title, logo image/upload, and favicon image/upload with previews and storefront-wide application.
- Search and admin loading fallbacks, skeletons, toasts, confirmations, empty/error states, responsive drawers, focus-managed dialogs, reduced-motion styles, and route-level code splitting.

## Important demo boundaries

**No backend or live payment gateway is connected.** Orders, edited catalog data, sessions, messages, and wishlist entries are stored only in this browser's `localStorage`. Payment interfaces record sample references only. They never claim to process, verify, or collect money. Card fields are transient, not transmitted, and not written into orders or storage. Contact submissions and newsletter subscriptions are saved locally and explicitly labeled as such.

All product names and brands are fictional. Product photos are illustrative presentation assets, not claims of authentic merchandise. Business contact details are replaceable placeholders in **Admin → Store settings**.

For production, add server-side sessions or a secure identity provider, database-backed roles checked on every API, validated relational order/product models, transactional inventory updates, object-storage image uploads, a verified payment gateway, server-side coupon rules, rate limiting, security headers, and real customer-service messaging. Do not treat local role gates or browser-calculated totals as trusted authorization or payment logic.

## Validation

Vitest and Testing Library cover:

- Catalog integrity and relevant specifications.
- Search/filter/sort behavior and regional totals.
- Coupon thresholds and stock calculations.
- Cross-variant cart limits and persistence.
- Order creation, discount totals, and inventory deduction.
- Admin roles, product edits, and order status changes.
- Checkout errors and a valid end-to-end demo order.
- Mobile navigation and live search suggestions.
- Every major route plus the authenticated admin overview with console-error assertions.

## Structure

- `src/components`: reusable storefront, checkout, account, and admin components.
- `src/context`: shared persistent commerce state and actions.
- `src/data`: catalog, seed orders, settings, coupons, and Bangladesh locations.
- `src/pages`: customer, content, checkout, account, and admin routes.
- `src/utils`: validated calculations, filtering, formatting, and storage helpers.
- `src/test`: calculation, provider, UI, and route smoke tests.
- `public/images`: local demonstration photography.
