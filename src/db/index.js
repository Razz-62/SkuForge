import { Pool } from "pg";
import config from "../config/config.js";

const isLocalHost = (url = "") =>
  url.includes("localhost") || url.includes("127.0.0.1");

/**
 * Build pg Pool configuration with NeonDB-compatible SSL handling.
 * @param {string} [connectionString=config.connection_string]
 */
export const createPoolConfig = (
  connectionString = process.env.DB_URL ||
    process.env.DATABASE_URL ||
    config.connection_string
) => {
  const useSsl =
    process.env.PGSSL === "true" ||
    (Boolean(connectionString) &&
      (!isLocalHost(connectionString) ||
        connectionString.includes("sslmode=require")));

  return {
    connectionString,
    ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  };
};

export const pool = new Pool(createPoolConfig());

// Neon scales to zero and closes idle TCP connections; prevent unhandled pool errors.
pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err);
});

/**
 * Initialize products and product_details tables in PostgreSQL.
 * @param {{ query: Function }} [db=pool]
 */
export const initDB = async (db = pool) => {
  if (db === pool && !(process.env.DB_URL || process.env.DATABASE_URL)) {
    throw new Error(
      "DB_URL (or DATABASE_URL) is not set. Add your NeonDB connection string to .env"
    );
  }

  await db.query(`CREATE SCHEMA IF NOT EXISTS public;`);

  await db.query(`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      sku VARCHAR(100) UNIQUE NOT NULL,
      price NUMERIC NOT NULL,
      stock INT DEFAULT 0,
      is_available BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS product_details (
      id SERIAL PRIMARY KEY,
      product_id INT UNIQUE REFERENCES products(id) ON DELETE CASCADE,
      description TEXT,
      manufacturer VARCHAR(255),
      warranty_months INT,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);

  console.log("Database is connected Successfully!!");
};
