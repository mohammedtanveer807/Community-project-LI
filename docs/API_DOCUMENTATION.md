# StockPulse REST API Documentation

Base URL: `http://localhost:8080/api`  
All protected endpoints require header: `Authorization: Bearer <JWT_TOKEN>`

Standard response envelope:
```json
{
  "success": true,
  "message": "Success",
  "data": { ... },
  "timestamp": "2026-12-26T14:30:00Z"
}
```

## Authentication (`/api/auth`)
- `POST /api/auth/register` — Create a new user account (`fullName`, `email`, `password`, `phone`, `role`)
- `POST /api/auth/login` — Authenticate and receive JWT token + user profile
- `POST /api/auth/logout` — Log out current session
- `POST /api/auth/forgot-password` — Initiate password reset
- `GET /api/auth/me` — Fetch logged-in user profile
- `PUT /api/auth/me` — Update logged-in user profile

## Dashboard (`/api/dashboard`)
- `GET /api/dashboard/summary?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`
- `GET /api/dashboard/sales-chart?days=30`
- `GET /api/dashboard/top-products?limit=5`
- `GET /api/dashboard/category-sales`

## Products (`/api/products`) & Categories (`/api/categories`)
- `GET /api/products?search=&categoryId=&page=0&size=50&sortBy=createdAt&sortDir=desc`
- `GET /api/products/{id}`
- `POST /api/products`
- `PUT /api/products/{id}`
- `DELETE /api/products/{id}` *(Admin only — soft delete)*
- `GET /api/categories`, `POST /api/categories`, `PUT /api/categories/{id}`, `DELETE /api/categories/{id}`

## Inventory (`/api/inventory`)
- `GET /api/inventory`
- `GET /api/inventory/low-stock`
- `GET /api/inventory/transactions?productId=&page=0&size=50`
- `POST /api/inventory/stock-in`
- `POST /api/inventory/stock-out`
- `POST /api/inventory/adjust?type=ADJUSTMENT|DAMAGED|EXPIRED`

## Sales & Billing (`/api/sales`)
- `GET /api/sales?page=0&size=50`
- `GET /api/sales/{id}`
- `GET /api/sales/{id}/invoice`
- `POST /api/sales` — Backend-authoritative pricing, GST, COGS, profit, stock deduction, invoice snapshot
- `POST /api/sales/{id}/return` — Process product return and optionally restore stock

## Customers (`/api/customers`) & Suppliers (`/api/suppliers`)
- `GET / POST / PUT /{id} / DELETE /{id}` *(Delete is Admin only)*
- `GET /api/customers/{id}/sales`
- `GET /api/suppliers/{id}/purchases`

## Purchases (`/api/purchases`)
- `GET /api/purchases`, `GET /api/purchases/{id}`
- `POST /api/purchases` — Create purchase order (`markReceived: true` auto-adds stock)
- `POST /api/purchases/{id}/receive` — Mark PO received and increment inventory

## Reports (`/api/reports`)
- `GET /api/reports/sales`
- `GET /api/reports/inventory`
- `GET /api/reports/profit-loss`
- `GET /api/reports/gst`

## Notifications (`/api/notifications`) & Settings (`/api/settings`)
- `GET /api/notifications`, `PATCH /api/notifications/{id}/read`, `PATCH /api/notifications/read-all`
- `GET /api/settings`, `PUT /api/settings`
