import { Response } from "express";
import { RetailerRequest } from "../middlewares/requireApprovedRetailer";
import * as categoryService from "../services/category.service";
import { AppError } from "../utils/appError";
import { sendSuccess } from "../utils/response";

const requireOrgId = (req: RetailerRequest): string => {
  if (!req.organizationId) {
    throw new AppError(403, "FORBIDDEN", "Organization context is required");
  }
  return req.organizationId;
};

export const listCategories = async (req: RetailerRequest, res: Response) => {
  const data = await categoryService.listCategories(requireOrgId(req));
  return sendSuccess(res, 200, data);
};

export const createCategory = async (req: RetailerRequest, res: Response) => {
  const data = await categoryService.createCategory(
    requireOrgId(req),
    req.body
  );
  return sendSuccess(res, 201, data, "Category created");
};

export const updateCategory = async (req: RetailerRequest, res: Response) => {
  const id = req.params.id as string;
  const data = await categoryService.updateCategory(
    requireOrgId(req),
    id,
    req.body
  );
  return sendSuccess(res, 200, data, "Category updated");
};

export const deleteCategory = async (req: RetailerRequest, res: Response) => {
  const id = req.params.id as string;
  await categoryService.deleteCategory(requireOrgId(req), id);
  return sendSuccess(res, 200, null, "Category deleted");
};
