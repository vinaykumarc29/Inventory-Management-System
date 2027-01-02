import { Router } from "express";
import * as categoryController from "../controllers/category.controller";
import { authenticate } from "../middlewares/auth";
import { requireApprovedRetailer } from "../middlewares/requireApprovedRetailer";
import { validate } from "../middlewares/validate";
import {
  createCategorySchema,
  idParamSchema,
  updateCategorySchema,
} from "../validators/inventory.validator";

const router = Router();

router.use(authenticate, requireApprovedRetailer);

router.get("/", categoryController.listCategories);
router.post(
  "/",
  validate(createCategorySchema),
  categoryController.createCategory
);
router.patch(
  "/:id",
  validate(updateCategorySchema),
  categoryController.updateCategory
);
router.delete(
  "/:id",
  validate(idParamSchema),
  categoryController.deleteCategory
);

export default router;
