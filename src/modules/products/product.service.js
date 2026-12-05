import { pool } from "../../db/index.js";

const createProductIntoDB = async (payload, db = pool) => {
  const { title, sku, price, stock, is_available } = payload;

  const result = await db.query(
    `INSERT INTO products(title, sku, price, stock, is_available)
     VALUES($1, $2, $3, COALESCE($4, 0), COALESCE($5, true))
     RETURNING *`,
    [title, sku, price, stock ?? null, is_available ?? null]
  );

  return result;
};

const getAllProductsFromDB = async (db = pool) => {
  const result = await db.query(`SELECT * FROM products ORDER BY id ASC`);
  return result;
};

const getProductFromDB = async (id, db = pool) => {
  const result = await db.query(`SELECT * FROM products WHERE id = $1`, [id]);
  return result;
};

const updateProductFromDB = async (payload, id, db = pool) => {
  const { title, sku, price, stock, is_available } = payload;

  const result = await db.query(
    `UPDATE products
     SET
       title = COALESCE($1, title),
       sku = COALESCE($2, sku),
       price = COALESCE($3, price),
       stock = COALESCE($4, stock),
       is_available = COALESCE($5, is_available),
       updated_at = NOW()
     WHERE id = $6
     RETURNING *`,
    [
      title ?? null,
      sku ?? null,
      price ?? null,
      stock ?? null,
      is_available ?? null,
      id,
    ]
  );

  return result;
};

const deleteProductFromDB = async (id, db = pool) => {
  const result = await db.query(
    `DELETE FROM products WHERE id = $1 RETURNING *`,
    [id]
  );
  return result;
};

export const productService = {
  createProductIntoDB,
  getAllProductsFromDB,
  getProductFromDB,
  updateProductFromDB,
  deleteProductFromDB,
};
