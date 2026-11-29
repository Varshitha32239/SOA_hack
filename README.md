# Freshflow Grocery Market

A responsive grocery shopping storefront and fulfillment operations demo built with React, TypeScript, Vite, Tailwind CSS, React Router, Recharts, React Hook Form, and Lucide.

## Requirements

- Node.js 20.19+ (or 22.12+)
- npm

## Setup

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with `npm run build`, run lint checks with `npm run lint`, or serve the build locally with `npm run preview`.

## Demo roles

The app opens on a sign-in page. All three frontend-only demo roles must sign in before their workspace routes are available:

- **User:** Browse and search groceries, filter by aisle, add products to a persistent cart, and complete a mock checkout.
- **Store Manager:** Review the store order queue and stock alerts, advance orders, and open inventory, fulfillment, and procurement tools.
- **Admin:** Use the full operations workspace for orders, fulfillment, inventory, warehouse, dispatch, suppliers, analytics, notifications, users, and settings.

Use the role picker in the header to switch roles; it returns to sign-in instead of opening another role directly. Demo sign-in uses local browser state only. It is not production authentication or authorization.

## Demo features

- Dashboard with order and fulfillment charts, KPIs, recent orders, stock alerts, and warehouse activity.
- Grocery storefront with marketplace-style search, aisle filters, product cards, quantity controls, cart, delivery details, and mock checkout priced in Indian rupees (₹).
- Routed pages for store management, orders, fulfillment, inventory, warehouse, dispatch, procurement, analytics, notifications, users, settings, and demo sign-in.
- Search and status/category filters, interactive order status updates, stock adjustments, supplier and user management, notifications, and CSV downloads.
- Browser `localStorage` persistence for editable demo data and the shopping cart. Use **Admin → Settings → Reset demo data** to restore sample values.
- Responsive sidebar navigation and a compact mobile navigation drawer.

## Dependencies

Runtime packages: `react`, `react-dom`, `react-router-dom`, `lucide-react`, `recharts`, and `react-hook-form`.

Development packages: Vite, TypeScript, Tailwind CSS 3, PostCSS, Autoprefixer, and Oxlint. Install all dependencies using `npm install`.

## Demo and security notes

All records and analytics are illustrative sample data. Changes are saved only in the current browser and are not synchronized to a backend. Checkout does not collect payment. Sign-in and role-based navigation are frontend demonstrations only; they do not provide authentication or production access control.
