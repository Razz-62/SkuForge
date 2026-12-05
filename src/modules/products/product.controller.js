import sendResponse from "../../utils/sendResponse.js";
import {
  extractCreateProductPayload,
  extractUpdateProductPayload,
} from "./product.interface.js";
import { productService } from "./product.service.js";

const sendProductNotFound = (res) =>
  sendResponse(res, {
    statusCode: 404,
    success: false,
    message: "Product Not found!!",
  });

const sendProductError = (res, error) =>
  sendResponse(res, {
    statusCode: error?.code === "23505" ? 409 : 500,
    success: false,
    message:
      error?.code === "23505"
        ? "Product with this SKU already exists"
        : error?.message,
    error,
  });

const createProduct = async (req, res) => {
  try {
    const payload = extractCreateProductPayload(req.body);

    if (
      !payload.title ||
      !payload.sku ||
      payload.price === undefined ||
      payload.price === null
    ) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "title, sku, and price are required",
      });
    }

    const result = await productService.createProductIntoDB(payload);

    return sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Product created!!",
      data: result.rows[0],
    });
  } catch (error) {
    return sendProductError(res, error);
  }
};

const getAllProducts = async (_req, res) => {
  try {
    const result = await productService.getAllProductsFromDB();

    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Products retrieved successfully!!",
      data: result.rows,
    });
  } catch (error) {
    return sendProductError(res, error);
  }
};

const getProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await productService.getProductFromDB(id);

    if (result.rowCount === 0) {
      return sendProductNotFound(res);
    }

    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Product retrieved successfully!!",
      data: result.rows[0],
    });
  } catch (error) {
    return sendProductError(res, error);
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const payload = extractUpdateProductPayload(req.body);
    const result = await productService.updateProductFromDB(payload, id);

    if (result.rowCount === 0) {
      return sendProductNotFound(res);
    }

    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Product Info Updated successfully!!",
      data: result.rows[0],
    });
  } catch (error) {
    return sendProductError(res, error);
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await productService.deleteProductFromDB(id);

    if (result.rowCount === 0) {
      return sendProductNotFound(res);
    }

    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Product Deleted Successfully!!",
      data: result.rows[0],
    });
  } catch (error) {
    return sendProductError(res, error);
  }
};

export const productController = {
  createProduct,
  getAllProducts,
  getProduct,
  updateProduct,
  deleteProduct,
};
