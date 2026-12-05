import { Router } from "express";
import { productDetailsController } from "./productDetails.controller.js";

const router = Router();

router.post("/", productDetailsController.createProductDetails);
router.get("/", productDetailsController.getAllProductDetails);
router.get("/:productId", productDetailsController.getProductDetailsByProductId);

export const productDetailsRoute = router;
