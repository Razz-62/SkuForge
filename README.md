# Product & Product Details Management API

A modular **Node.js (ESM) + Express + PostgreSQL (NeonDB)** REST API built with raw parameterized SQL queries (`pg`).  
The project follows a clean, layered modular architecture (`interface`, `route`, `controller`, `service`) with a 1-to-1 relational schema between `products` and `product_details`, local request logging, centralized error handling, and Vercel serverless deployment support.

---

## Tech Stack

- **Runtime:** Node.js (`"type": "module"`, ES Modules)
- **Framework:** Express (`^4.21.2`)
- **Database:** PostgreSQL on NeonDB via `pg` (`^8.13.3`)
- **Configuration & Middleware:** `dotenv` (`^16.4.7`), `cors` (`^2.8.5`)
- **Neon Tooling:** `@neon/config` (`^1.14.17`), `@neon/env` (`^2.1.20`)
- **Deployment:** Vercel Serverless (`@vercel/node` via `vercel.json` + `api/index.js`)

---

## Project Structure

```text
product/
├── api/
│   └── index.js                          # Vercel serverless entrypoint (lazy initDB + Express handler)
├── src/
│   ├── app.js                            # Express app setup, middleware, routes, 404 & error handlers
│   ├── server.js                         # Local server startup (initDB + app.listen)
│   ├── config/
│   │   └── config.js                     # Loads .env variables (PORT, DB_URL/DATABASE_URL, JWT secrets)
│   ├── db/
│   │   └── index.js                      # pg Pool config (NeonDB SSL), pool error handler, and initDB()
│   ├── middleware/
│   │   ├── globalErrorHandler.js         # Express error-handling middleware using sendResponse
│   │   └── logger.js                     # Logs requests to logger.txt locally or console on Vercel
│   ├── modules/
│   │   ├── products/
│   │   │   ├── product.interface.js      # JSDoc typedefs & payload extractors for products
│   │   │   ├── product.service.js        # Raw SQL CRUD queries for products
│   │   │   ├── product.controller.js     # HTTP handlers, validation, and 404/409 handling
│   │   │   └── product.route.js          # Express router mounted at /api/v1/products
│   │   └── productDetails/
│   │       ├── productDetails.interface.js  # JSDoc typedefs & payload extractor for product_details
│   │       ├── productDetails.service.js    # Raw SQL queries with product existence validation
│   │       ├── productDetails.controller.js # HTTP handlers and error responses
│   │       └── productDetails.route.js      # Express router mounted at /api/v1/product-details
│   └── utils/
│       └── sendResponse.js               # Standardized JSON response helper
├── .env.example                          # Environment variable template
├── .gitignore
├── neon.ts                               # Neon configuration file
├── package.json
└── vercel.json                           # Routes all incoming requests to /api/index.js
```

---

## Database Schema (`initDB`)

`initDB()` in `src/db/index.js` ensures the `public` schema exists (`CREATE SCHEMA IF NOT EXISTS public;`) and creates both tables with `CREATE TABLE IF NOT EXISTS`:

### 1. `products`

| Column | Type & Constraints | Notes |
| --- | --- | --- |
| `id` | `SERIAL PRIMARY KEY` | Auto-incrementing identifier |
| `title` | `VARCHAR(255) NOT NULL` | Product title |
| `sku` | `VARCHAR(100) UNIQUE NOT NULL` | Unique Stock Keeping Unit |
| `price` | `NUMERIC NOT NULL` | Product price |
| `stock` | `INT DEFAULT 0` | Defaults to `0` when omitted |
| `is_available` | `BOOLEAN DEFAULT true` | Defaults to `true` when omitted |
| `created_at` | `TIMESTAMP DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMP DEFAULT NOW()` | Last updated timestamp |

### 2. `product_details` (1-to-1 with `products`)

| Column | Type & Constraints | Notes |
| --- | --- | --- |
| `id` | `SERIAL PRIMARY KEY` | Auto-incrementing identifier |
| `product_id` | `INT UNIQUE REFERENCES products(id) ON DELETE CASCADE` | Enforces 1-to-1 relation and cascades deletes |
| `description` | `TEXT` | Optional product description |
| `manufacturer` | `VARCHAR(255)` | Optional manufacturer name |
| `warranty_months` | `INT` | Optional warranty duration in months |
| `created_at` | `TIMESTAMP DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMP DEFAULT NOW()` | Last updated timestamp |

### NeonDB Connection Handling

- `createPoolConfig()` in `src/db/index.js` reads `DB_URL` (or falls back to `DATABASE_URL`) and automatically enables `ssl: { rejectUnauthorized: false }` for remote hosts or `sslmode=require` URLs.
- A `pool.on("error", ...)` listener prevents unhandled socket errors when Neon scales compute to zero and closes idle connections.

---

## Response Format & Middleware

- **Standard Response (`src/utils/sendResponse.js`):**
  Every module endpoint returns JSON in a consistent structure:
  ```json
  {
    "success": true,
    "message": "Product created!!",
    "data": {},
    "error": null
  }
  ```
- **Request Logger (`src/middleware/logger.js`):**
  Appends `Method`, `URL`, and timestamp to `logger.txt` in local environments, or writes to `console.log` when `process.env.VERCEL` is set (since Vercel's deployment filesystem is read-only).
- **Global Error Handler (`src/middleware/globalErrorHandler.js`):**
  Catches forwarded Express errors and responds using `sendResponse`.

---

## API Endpoints

Base URL (local): `http://localhost:8000`

### Health Check

- **`GET /`** — Returns `{ "success": true, "message": "This is root route" }`.

### Products (`/api/v1/products`)

1. **`POST /api/v1/products`** — Create a product
   - **Required fields:** `title`, `sku`, `price` (`400` if missing).
   - **Optional fields:** `stock` (defaults to `0` via `COALESCE($4, 0)`), `is_available` (defaults to `true` via `COALESCE($5, true)`).
   - **SQL behavior:** Inserts row and returns it with `RETURNING *`.
   - **Conflict:** Returns `409` if `sku` already exists (`23505`).

2. **`GET /api/v1/products`** — Get all products
   - **SQL behavior:** `SELECT * FROM products ORDER BY id ASC`.

3. **`GET /api/v1/products/:id`** — Get product by ID
   - **SQL behavior:** `SELECT * FROM products WHERE id = $1`.
   - **Not found:** When `rowCount === 0`, returns `404` with `"Product Not found!!"`.

4. **`PUT /api/v1/products/:id`** — Partial or full update
   - **SQL behavior:** Updates only provided fields using `COALESCE($n, column)` with `?? null` parameters, sets `updated_at = NOW()`, and returns the updated row via `RETURNING *`.
   - **Not found:** When `rowCount === 0`, returns `404` with `"Product Not found!!"`.

5. **`DELETE /api/v1/products/:id`** — Delete a product
   - **SQL behavior:** `DELETE FROM products WHERE id = $1 RETURNING *` (cascades to `product_details`).
   - **Not found:** When `rowCount === 0`, returns `404` with `"Product Not found!!"`.

### Product Details (`/api/v1/product-details`)

1. **`POST /api/v1/product-details`** — Create 1-to-1 product details
   - **Required field:** `product_id` (`400` if missing).
   - **Validation:** First queries `SELECT * FROM products WHERE id = $1`. If `rowCount === 0`, throws `Error("Product does not exist")` (handled as `404`).
   - **SQL behavior:** Inserts into `product_details` (`description ?? null`, `manufacturer ?? null`, `warranty_months ?? null`) and returns the row via `RETURNING *`.
   - **Conflict:** Returns `409` if details already exist for that `product_id` (`23505`).

2. **`GET /api/v1/product-details`** — List all product details
   - **SQL behavior:** Joins `product_details` with `products` (`title`, `sku`, `price`) ordered by `pd.id ASC`.

3. **`GET /api/v1/product-details/:productId`** — Get details by `product_id`
   - **Not found:** Returns `404` with `"Product details not found!!"` when `rowCount === 0`.

---

## Local Setup & Running

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**  
   Copy `.env.example` to `.env` and fill in your values:
   ```env
   PORT=8000
   DB_URL=postgresql://<user>:<password>@<endpoint>.neon.tech/<dbname>?sslmode=require
   JWT_SECRET=your_jwt_secret
   JWT_REFRESH_SECRET=your_jwt_refresh_secret
   ```
3. **Run in development mode (auto-reloads with `node --watch`):**
   ```bash
   npm run dev
   ```
   *(On Windows PowerShell if `npm.ps1` is restricted, run `npm.cmd run dev` or `node --watch src/server.js`.)*
4. **Run in production mode:**
   ```bash
   npm start
   ```

---

## Deploying to Vercel

- `vercel.json` rewrites all incoming paths (`/(.*)`) to `/api/index.js`.
- `api/index.js` runs `initDB()` once per cold start (`ensureDB()`) and forwards requests to the Express `app`.
- In your Vercel project's **Settings → Environment Variables**, configure:
  - `DB_URL` (your NeonDB PostgreSQL connection string)
  - `JWT_SECRET`
  - `JWT_REFRESH_SECRET`
