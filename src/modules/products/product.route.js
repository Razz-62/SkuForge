import { Router } from "express";
import { productController } from "./product.controller.js";

const router = Router();

router.post("/", productController.createProduct);
router.get("/", productController.getAllProducts);
router.get("/:id", productController.getProduct);
router.put("/:id", productController.updateProduct);
router.delete("/:id", productController.deleteProduct);

export const productRouter = router;
