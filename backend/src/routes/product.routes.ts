import { Router } from "express";
import * as productController from "../controllers/product.controller";
import { authenticate } from "../middlewares/auth";
import { requireApprovedRetailer } from "../middlewares/requireApprovedRetailer";
import { validate } from "../middlewares/validate";
import {
  adjustStockSchema,
  createProductSchema,
  idParamSchema,
  listMovementsSchema,
  listProductsSchema,
  restockProductSchema,
  updateProductSchema,
} from "../validators/inventory.validator";

const router = Router();

router.use(authenticate, requireApprovedRetailer);

router.get("/", validate(listProductsSchema), productController.listProducts);
router.post("/", validate(createProductSchema), productController.createProduct);
router.get("/:id", validate(idParamSchema), productController.getProductById);
router.patch(
  "/:id",
  validate(updateProductSchema),
  productController.updateProduct
);
router.delete(
  "/:id",
  validate(idParamSchema),
  productController.deleteProduct
);
router.post(
  "/:id/restock",
  validate(restockProductSchema),
  productController.restockProduct
);
router.post(
  "/:id/adjustments",
  validate(adjustStockSchema),
  productController.adjustProductStock
);
router.get(
  "/:id/movements",
  validate(listMovementsSchema),
  productController.listProductMovements
);

export default router;
