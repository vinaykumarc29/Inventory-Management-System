import { Router } from "express";
import * as adminController from "../controllers/admin.controller";
import { authenticate } from "../middlewares/auth";
import { requireRole } from "../middlewares/requireRole";
import { validate } from "../middlewares/validate";
import {
  listOrganizationsSchema,
  organizationIdParamSchema,
  rejectOrganizationSchema,
} from "../validators/admin.validator";

const router = Router();

// Every route under /api/v1/admin requires an authenticated ADMIN user
router.use(authenticate, requireRole("ADMIN"));

router.get("/dashboard", adminController.getDashboard);

router.get(
  "/organizations",
  validate(listOrganizationsSchema),
  adminController.listOrganizations
);

router.get(
  "/organizations/:id",
  validate(organizationIdParamSchema),
  adminController.getOrganizationById
);

router.patch(
  "/organizations/:id/approve",
  validate(organizationIdParamSchema),
  adminController.approveOrganization
);

router.patch(
  "/organizations/:id/reject",
  validate(rejectOrganizationSchema),
  adminController.rejectOrganization
);

router.patch(
  "/organizations/:id/suspend",
  validate(organizationIdParamSchema),
  adminController.suspendOrganization
);

router.patch(
  "/organizations/:id/reactivate",
  validate(organizationIdParamSchema),
  adminController.reactivateOrganization
);

export default router;
