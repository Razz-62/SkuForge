/**
 * @typedef {Object} IProductDetails
 * @property {number} id
 * @property {number} product_id
 * @property {string|null} description
 * @property {string|null} manufacturer
 * @property {number|null} warranty_months
 * @property {Date} created_at
 * @property {Date} updated_at
 */

/**
 * @typedef {Object} ICreateProductDetailsPayload
 * @property {number} product_id
 * @property {string} [description]
 * @property {string} [manufacturer]
 * @property {number} [warranty_months]
 */

/**
 * Extract and normalize fields for creating product details.
 * @param {Record<string, any>} body
 * @returns {ICreateProductDetailsPayload}
 */
export const extractCreateProductDetailsPayload = (body = {}) => ({
  product_id: body.product_id,
  description: body.description,
  manufacturer: body.manufacturer,
  warranty_months: body.warranty_months,
});
