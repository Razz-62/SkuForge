import { pool } from "../../db/index.js";

const createProductDetailsIntoDB = async (payload, db = pool) => {
  const { product_id, description, manufacturer, warranty_months } = payload;

  const product = await db.query(
    `SELECT * FROM products WHERE id = $1`,
    [product_id]
  );

  if (product.rowCount === 0) {
    throw new Error("Product does not exist");
  }

  const result = await db.query(
    `INSERT INTO product_details(product_id, description, manufacturer, warranty_months)
     VALUES($1, $2, $3, $4)
     RETURNING *`,
    [
      product_id,
      description ?? null,
      manufacturer ?? null,
      warranty_months ?? null,
    ]
  );

  return result;
};

const getAllProductDetailsFromDB = async (db = pool) => {
  const result = await db.query(
    `SELECT pd.*, p.title, p.sku, p.price
     FROM product_details pd
     JOIN products p ON p.id = pd.product_id
     ORDER BY pd.id ASC`
  );
  return result;
};

const getProductDetailsByProductIdFromDB = async (productId, db = pool) => {
  const result = await db.query(
    `SELECT * FROM product_details WHERE product_id = $1`,
    [productId]
  );
  return result;
};

export const productDetailsService = {
  createProductDetailsIntoDB,
  getAllProductDetailsFromDB,
  getProductDetailsByProductIdFromDB,
};
