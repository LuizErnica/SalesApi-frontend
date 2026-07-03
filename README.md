# Sales Frontend — Angular 18

Angular frontend for the **Sales API** (.NET 10).

## Prerequisites

- Node.js 20+
- Angular CLI 18: `npm install -g @angular/cli`
- Backend running at `https://localhost:7000`

## Installation

```bash
npm install
```

## Run

```bash
npm start
# Open: http://localhost:4200
```

The proxy automatically redirects `/api/*` requests to `https://localhost:7000`.

## Default Login

| Field | Value |
|-------|-------|
| Email | admin@salesapi.com |
| Password | Admin@123 |

## Project Structure

```
src/app/
├── core/
│   ├── models/        # TypeScript interfaces (mirror the backend DTOs)
│   ├── services/      # AuthService, UserService, ProductService, SaleService, ToastService
│   └── interceptors/  # jwtInterceptor (injects Bearer token), authGuard, adminGuard
├── features/
│   ├── auth/          # Login, Register
│   ├── dashboard/     # Overview with statistics and tables
│   ├── products/      # Product CRUD with filters
│   ├── sales/         # Sales CRUD with shopping cart and status management
│   └── users/         # User CRUD (Admin only)
└── shared/
    └── components/    # LayoutComponent (sidebar), ToastComponent
```

## Features

- JWT authentication with automatic token handling via interceptor
- Role-based access control (Admin/Customer) using route guards
- Responsive sidebar with active route highlighting
- Dashboard with metrics, recent sales, and low-stock alerts
- Full CRUD for Products, Sales, and Users using modal dialogs
- Shopping cart for creating sales
- Sales status management (Pending → Confirmed/Cancelled)
- Toast notification system
- Table filtering and search
