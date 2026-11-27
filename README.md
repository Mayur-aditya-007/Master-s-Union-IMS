# Master-s-Union-IMS

> Masters' Union Makers Lab — Inventory Management System (Next.js 14 App Router, TypeScript, Tailwind CSS, Zustand, TanStack Table, Recharts).

## Overview
A production-quality inventory management system for the university makerspace. Built around an immutable transaction ledger architecture where all stock quantities are purely derived.

## Key Features
- **Immutable Transaction Ledger:** Every movement (`RECEIVE`, `ISSUE`, `RETURN`, `CONSUME`, `DAMAGE`, `REPAIR`, `WRITE_OFF`, `ADJUST`) is an audit entry.
- **Strict Conservation Law:** `available + issued + damaged === total` holds across all catalog items.
- **5S Storage System:** Color-coded storage zones (Zone A to Zone H) and bin mapping.
- **Student Checkout & Returns:** Rapid issue sidebar with due dates, plus 2-tap graded returns (`Good`, `Damaged`, `Lost`).
- **Industrial QR Labels:** 50×30mm printable bin QR labels and dedicated mobile landing view (`/inventory/[code]`).
- **Maintenance & Dead Stock Registers:** Dedicated panels for equipment repair and idle capital monitoring.
- **Automated Replenishment:** Formula-driven purchase order generation and delivery receiving.

## Tech Stack
- **Framework:** Next.js 14 App Router, React 18, TypeScript (strict)
- **Styling:** Tailwind CSS, Radix UI primitives, Lucide icons
- **State Management:** Zustand with `persist` middleware (`localStorage`)
- **Data & Tables:** TanStack Table v8, Recharts
- **Forms & Validation:** React Hook Form, Zod
- **Utilities:** date-fns, sonner toasts, qrcode.react

## Getting Started
```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build
```
