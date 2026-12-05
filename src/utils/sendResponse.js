/**
 * Standard JSON API response helper matching the reference project format.
 * @param {import("express").Response} res
 * @param {{ statusCode: number, success: boolean, message: string, data?: any, error?: any }} payload
 */
const sendResponse = (res, payload) => {
  return res.status(payload.statusCode).json({
    success: payload.success,
    message: payload.message,
    data: payload.data,
    error: payload.error,
  });
};

export default sendResponse;
