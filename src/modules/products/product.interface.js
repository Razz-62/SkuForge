/**
 * @typedef {Object} IProduct
 * @property {string} title
 * @property {string} sku
 * @property {number|string} price
 * @property {number} [stock]
 * @property {boolean} [is_available]
 */

/**
 * @typedef {Object} UpdateProduct
 * @property {string} [title]
 * @property {string} [sku]
 * @property {number|string} [price]
 * @property {number} [stock]
 * @property {boolean} [is_available]
 */

/**
 * Extract product creation fields from request body.
 * @param {Record<string, any>} body
 * @returns {IProduct}
 */
export const extractCreateProductPayload = (body = {}) => ({
  title: body.title,
  sku: body.sku,
  price: body.price,
  stock: body.stock,
  is_available: body.is_available,
});

/**
 * Extract product update fields from request body.
 * @param {Record<string, any>} body
 * @returns {UpdateProduct}
 */
export const extractUpdateProductPayload = (body = {}) => ({
  title: body.title,
  sku: body.sku,
  price: body.price,
  stock: body.stock,
  is_available: body.is_available,
});
