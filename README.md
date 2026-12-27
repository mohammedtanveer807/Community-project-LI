# StockPulse — Digital Inventory & Sales Management System

A full-stack, commercial-grade **Digital Inventory and Sales Management System** built for retail shops, wholesalers, supermarkets, and small business owners. It combines a futuristic 3D SaaS frontend with a secure REST API backend and a relational Supabase PostgreSQL database.

> **Note:** Implementation technologies are strictly hidden from all user-facing screens so the product presents as a polished commercial SaaS platform. Technical details live exclusively in this developer documentation.

## Architecture

```
Next.js Frontend (App Router, TypeScript, Tailwind CSS, Recharts, Framer Motion)
        │
        ▼  REST API + JWT Bearer Token
Java Spring Boot Backend (Spring Web, Security, Data JPA, Hibernate, Maven)
        │
        ▼  JDBC / HikariCP
Supabase PostgreSQL Database (16 Relational Tables, UUID PKs, DECIMAL Money)
```

## Key Features

- **Premium 3D Landing Page** — Interactive mouse-follow 3D warehouse & dashboard stage, animated stats, and reduced-motion accessibility fallback.
- **Authentication & RBAC** — Login, Registration, Forgot Password, BCrypt password hashing, JWT authentication, and Admin/Staff roles.
- **3D Business Dashboard** — Live KPI cards, daily/monthly revenue & profit area chart, category-wise sales donut chart, top-selling products bar chart, and low-stock alerts.
- **Product Management** — Full CRUD, 3D tilt card view + table view, SKU generator, barcode field, configurable GST rates, category filtering, and CSV export.
- **Inventory Control** — Stock In, Stock Out, Damaged/Expired tracking, automatic movement history, restock recommendations, and negative-stock protection.
- **Billing / POS** — Fast search by name/SKU/barcode, cart with quantity controls, discounts, backend-validated GST calculations, Cash/UPI/Card/Bank/Split payments, and printable PDF invoices.
- **Sales & Returns** — Sales history, filtering, CSV export, and return processing with automatic inventory restoration.
- **Purchases, Customers & Suppliers** — Purchase orders with one-click receive-stock automation, customer lifetime stats, and supplier payable tracking.
- **Reports & Analytics** — Profit & Loss summary, inventory valuation, GST tax slab breakdown, print/PDF and CSV export.
- **Smart Notifications** — Automatic deduplicated low-stock and out-of-stock alerts.

## Project Structure

```
digital-inventory-management/
├── frontend/               # Next.js 15 + React 19 + TypeScript + Tailwind CSS
├── backend/                # Java Spring Boot 3.3 REST API (JDK 17+ / JDK 21)
├── database/
│   ├── schema.sql          # Full 16-table Supabase PostgreSQL schema
│   ├── seed.sql            # Realistic Indian retail sample data
│   └── migrations/         # Versioned migration copies (V1, V2)
├── docs/
│   ├── API_DOCUMENTATION.md
│   └── SETUP_GUIDE.md
└── README.md
```

## Quick Start

### 1. Database (Supabase PostgreSQL)
1. Open your Supabase project → **SQL Editor**.
2. Run [`database/schema.sql`](database/schema.sql).
3. Run [`database/seed.sql`](database/seed.sql).

### 2. Backend (Java Spring Boot)
1. Copy `backend/.env.example` to `backend/.env` and fill in your Supabase JDBC URL, username, password, and JWT secret.
2. Export the environment variables and start the server:
```bash
cd backend
mvn spring-boot:run
```
Runs on `http://localhost:8080`.

### 3. Frontend (Next.js)
1. Copy `frontend/.env.example` to `frontend/.env.local`.
2. Install dependencies and start:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000`.

## Demo Credentials (Seeded Data)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@stockpulse.in` | `Admin@123` |
| **Staff** | `staff@stockpulse.in` | `Staff@123` |

## Testing

Run backend unit tests:
```bash
cd backend
mvn test
```

## Environment Variables

**Backend (`backend/.env`):**
- `SUPABASE_DB_URL`
- `SUPABASE_DB_USERNAME`
- `SUPABASE_DB_PASSWORD`
- `JWT_SECRET`
- `SERVER_PORT` (default `8080`)
- `FRONTEND_ORIGIN` (default `http://localhost:3000`)

**Frontend (`frontend/.env.local`):**
- `NEXT_PUBLIC_API_URL` (default `http://localhost:8080/api`)
