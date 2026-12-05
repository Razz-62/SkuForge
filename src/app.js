import cors from "cors";
import express from "express";
import globalErrorHandler from "./middleware/globalErrorHandler.js";
import logger from "./middleware/logger.js";
import { productDetailsRoute } from "./modules/productDetails/productDetails.route.js";
import { productRouter } from "./modules/products/product.route.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

app.use("/api/v1/products", productRouter);
app.use("/api/v1/product-details", productDetailsRoute);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
  });
});

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use(globalErrorHandler);

export default app;
