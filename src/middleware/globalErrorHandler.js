import sendResponse from "../utils/sendResponse.js";

const globalErrorHandler = (err, _req, res, _next) => {
  console.error(err?.stack || err);

  sendResponse(res, {
    statusCode: err?.statusCode || 500,
    success: false,
    message: err?.message || "Internal Server Error",
    error: err,
  });
};

export default globalErrorHandler;
