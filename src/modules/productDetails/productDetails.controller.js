import sendResponse from "../../utils/sendResponse.js";
import { extractCreateProductDetailsPayload } from "./productDetails.interface.js";
import { productDetailsService } from "./productDetails.service.js";

const sendProductDetailsError = (res, error) => {
  if (error?.message === "Product does not exist") {
    return sendResponse(res, {
      statusCode: 404,
      success: false,
      message: error.message,
      error,
    });
  }

  if (error?.code === "23505") {
    return sendResponse(res, {
      statusCode: 409,
      success: false,
      message: "Product details already exist for this product_id",
      error,
    });
  }

  return sendResponse(res, {
    statusCode: 500,
    success: false,
    message: error?.message,
    error,
  });
};

const createProductDetails = async (req, res) => {
  try {
    const payload = extractCreateProductDetailsPayload(req.body);

    if (payload.product_id === undefined || payload.product_id === null) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "product_id is required",
      });
    }

    const result = await productDetailsService.createProductDetailsIntoDB(
      payload
    );

    return sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Product details created successfully!!",
      data: result.rows[0],
    });
  } catch (error) {
    return sendProductDetailsError(res, error);
  }
};

const getAllProductDetails = async (_req, res) => {
  try {
    const result = await productDetailsService.getAllProductDetailsFromDB();

    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Product details retrieved successfully!!",
      data: result.rows,
    });
  } catch (error) {
    return sendProductDetailsError(res, error);
  }
};

const getProductDetailsByProductId = async (req, res) => {
  try {
    const { productId } = req.params;
    const result =
      await productDetailsService.getProductDetailsByProductIdFromDB(productId);

    if (result.rowCount === 0) {
      return sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "Product details not found!!",
      });
    }

    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Product details retrieved successfully!!",
      data: result.rows[0],
    });
  } catch (error) {
    return sendProductDetailsError(res, error);
  }
};

export const productDetailsController = {
  createProductDetails,
  getAllProductDetails,
  getProductDetailsByProductId,
};
