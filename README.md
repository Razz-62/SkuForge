# Product & Product Details API

A lightweight, production-ready REST API for managing a product catalog and its 1-to-1 specifications. Built with **Node.js (ESM)**, **Express**, and **PostgreSQL on NeonDB**, it skips heavy ORMs in favor of clean, parameterized raw SQL queries wrapped in a modular architecture.

Whether you're running it locally during development or deploying it serverless on Vercel, the project keeps database initialization, request logging, and error handling predictable and easy to follow.

---

## Why This Structure?

Each feature lives inside its own self-contained module (`interface`, `route`, `controller`, `service`) under `src/modules/`:

- **Interfaces** define clear payload shapes and extract only expected fields from incoming requests.
- **Routes** wire HTTP paths and methods directly to controller handlers.
- **Controllers** validate input, coordinate service calls, and return consistent JSON responses through `sendResponse`.
- **Services** talk directly to PostgreSQL with parameterized SQL (`$1, $2, ...`)—keeping query logic isolated and easy to reason about.

---

## Core Features

- **Full Product CRUD:** Create, list, fetch by ID, partially update, and delete products with clean HTTP status codes (`200`, `201`, `400`, `404`, `409`).
- **Safe Partial Updates:** Uses PostgreSQL `COALESCE` paired with JavaScript nullish coalescing (`?? null`) so `PUT` requests only overwrite fields you actually send—preserving values like `0` or `false` while refreshing `updated_at`.
- **Relational Integrity (1-to-1):** `product_details` enforces a unique foreign key reference to `products(id)` with `ON DELETE CASCADE`, and explicitly verifies that the parent product exists before inserting.
- **NeonDB Ready:** Automatically configures SSL for Neon connection strings, creates the `public` schema and tables on startup via `initDB()`, and handles idle connection closures gracefully.
- **Vercel Serverless Support:** Ships with `vercel.json` and a cold-start-aware `api/index.js` entrypoint, plus environment-aware request logging (`logger.txt` locally, `console.log` on Vercel).

---

## Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Web Framework:** Express (`4.x`)
- **Database:** PostgreSQL (NeonDB) via `pg` (`Pool`)
- **Utilities & Middleware:** `dotenv`, `cors`, custom request logger & global error handler
- **Deployment:** Vercel (`@vercel/node`)

---

## Project Layout

```text
product/
├── api/
│   └── index.js                       # Vercel serverless handler (runs initDB once per cold start)
├── src/
│   ├── app.js                         # Express setup, middleware, routes, and error handling
│   ├── server.js                      # Local HTTP server entrypoint
│   ├── config/
│   │   └── config.js                  # Environment variable loader
│   ├── db/
│   │   └── index.js                   # pg Pool configuration and initDB() schema setup
│   ├── middleware/
│   │   ├── logger.js                  # Request logger (file locally, stdout on Vercel)
│   │   └── globalErrorHandler.js      # Centralized fallback error handler
│   ├── modules/
│   │   ├── products/                  # Product CRUD module (interface, route, controller, service)
│   │   └── productDetails/            # 1-to-1 Product Details module
│   └── utils/
│       └── sendResponse.js            # Consistent JSON response helper
├── .env.example                       # Sample environment variables
├── package.json
└── vercel.json                        # Vercel rewrite configuration
```

---

## Database Schema

When the server starts, `initDB()` in `src/db/index.js` ensures the `public` schema exists and initializes two tables if they aren't already present:

### `products`
Stores core inventory and pricing data:
- `id` (`SERIAL PRIMARY KEY`)
- `title` (`VARCHAR(255) NOT NULL`)
- `sku` (`VARCHAR(100) UNIQUE NOT NULL`)
- `price` (`NUMERIC NOT NULL`)
- `stock` (`INT DEFAULT 0`)
- `is_available` (`BOOLEAN DEFAULT true`)
- `created_at` / `updated_at` (`TIMESTAMP DEFAULT NOW()`)

### `product_details`
Stores extended 1-to-1 specifications for a product:
- `id` (`SERIAL PRIMARY KEY`)
- `product_id` (`INT UNIQUE REFERENCES products(id) ON DELETE CASCADE`)
- `description` (`TEXT`)
- `manufacturer` (`VARCHAR(255)`)
- `warranty_months` (`INT`)
- `created_at` / `updated_at` (`TIMESTAMP DEFAULT NOW()`)

---

## API Reference

All responses follow a uniform JSON envelope:

```json
{
  "success": true,
  "message": "Product created!!",
  "data": { ... }
}
```

### Health Check

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Confirms the API is up and reachable |

### Products (`/api/v1/products`)

| Method | Endpoint | Behavior |
| --- | --- | --- |
| `POST` | `/api/v1/products` | Creates a product (`title`, `sku`, `price` required) and returns it via `RETURNING *`. Returns `409` on duplicate `sku`. |
| `GET` | `/api/v1/products` | Returns all products ordered by `id`. |
| `GET` | `/api/v1/products/:id` | Fetches a single product; returns `404` (`"Product Not found!!"`) if `rowCount === 0`. |
| `PUT` | `/api/v1/products/:id` | Partially updates provided fields using `COALESCE` and updates `updated_at = NOW()`. Returns `404` if not found. |
| `DELETE` | `/api/v1/products/:id` | Deletes the product (and cascades to its details). Returns `404` if not found. |

**Example — Create a product (`POST /api/v1/products`):**
```json
{
  "title": "Apple MacBook Air M3",
  "sku": "APPLE-MBA-M3-01",
  "price": 1099.99,
  "stock": 15,
  "is_available": true
}
```

### Product Details (`/api/v1/product-details`)

| Method | Endpoint | Behavior |
| --- | --- | --- |
| `POST` | `/api/v1/product-details` | Verifies `product_id` exists in `products` first (returns `404` `"Product does not exist"` if missing), then inserts details. Returns `409` if details already exist for that product. |
| `GET` | `/api/v1/product-details` | Lists all product details joined with their parent product's `title`, `sku`, and `price`. |
| `GET` | `/api/v1/product-details/:productId` | Fetches details for a specific `product_id` (`404` if not found). |

**Example — Add product details (`POST /api/v1/product-details`):**
```json
{
  "product_id": 1,
  "description": "13.6-inch Liquid Retina display, Apple M3 chip.",
  "manufacturer": "Apple Inc.",
  "warranty_months": 12
}
```

---

## Getting Started Locally

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
Copy `.env.example` to `.env` and add your NeonDB connection string:
```env
PORT=8000
DB_URL=postgresql://<user>:<password>@<endpoint>.neon.tech/<dbname>?sslmode=require
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_jwt_refresh_secret
```

### 3. Start the server
```bash
# Development (auto-reloads on file changes)
npm run dev

# Production
npm start
```

> **Windows PowerShell tip:** If script execution policy blocks `npm`, run `npm.cmd run dev` or `node --watch src/server.js`.

Once running, the API is available at `http://localhost:8000`.

---

## Deploying to Vercel

This repository is pre-configured for Vercel out of the box:

1. Push the project to GitHub (or deploy directly with the Vercel CLI).
2. In your Vercel project dashboard, go to **Settings → Environment Variables** and add:
   - `DB_URL`
   - `JWT_SECRET`
   - `JWT_REFRESH_SECRET`
3. Deploy—`vercel.json` automatically routes all traffic to `api/index.js`, which initializes the database tables on cold start and delegates requests to Express.
