# Cafe Management Frontend (`cafe-management-frontend`)

Modern, responsive, bilingual (Arabic RTL + English LTR), Light/Dark web application for the **Cafe Management Ecosystem**, built with **Next.js 16 (App Router, React Compiler)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **NextAuth v4** (zero-token-in-browser `httpOnly` sessions), **Redux Toolkit**, **Recharts**, and **Socket.IO**, aligned with the `FN-new-life-pharmacy` architecture.

## Included Portals & Modules
- **Separate Customer Website & QR Ordering (`/menu`, `/menu/order/[token]`)**: Public mobile-first digital menu completely isolated from admin routes, QR-verified locked table ordering, takeaway option, product sizes/add-ons customization, invoice review before checkout, and live Socket.IO order status tracking with 5-minute cancel countdown.
- **Admin Dashboard (`/dashboard`)**: Live KPIs, date filters, Sales & Profit trends, Category sales, Payment method distribution, Best-sellers.
- **Cashier POS (`/pos`)**: Fast category/product grid, barcode search, cart, discounts/coupons, **Split Payments** (Cash / E-Wallet / Bank Transfer), 80mm thermal receipt print.
- **Orders (`/orders`), Tables Floor Plan (`/tables`), Kitchen Display System (`/kitchen`)**: Real-time Socket.IO synchronization, QR modal, move/merge orders, live KDS elapsed timers.
- **Operations & Finance**: Products & Categories (`/products`), Inventory & FEFO Batches (`/inventory`), Ingredients & Recipes (`/ingredients`), Suppliers (`/suppliers`), Purchases (`/purchases`), Sales & Returns (`/sales`), Expenses (`/expenses`), Shifts (`/shifts`), Offers (`/offers`), Customers & Loyalty (`/customers`), Employees & Granular RBAC (`/employees`), Reports with PDF & Excel Export (`/reports`), Notifications (`/notifications`), Audit Logs (`/audit-logs`), Settings (`/settings`), and Profile (`/profile`).

## Setup & Running
```bash
npm install
cp .env.example .env.development
npm run dev           # Starts Next.js on http://localhost:3001
npm run typecheck     # TypeScript strict verification
npm run check:i18n    # Verify AR/EN dictionary parity
npm run build         # Production build
```
