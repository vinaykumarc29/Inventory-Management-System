import { Response } from "express";
import { RetailerRequest } from "../middlewares/requireApprovedRetailer";
import * as productService from "../services/product.service";
import { AppError } from "../utils/appError";
import { sendSuccess } from "../utils/response";
import {
  ListMovementsQuery,
  ListProductsQuery,
} from "../validators/inventory.validator";

const requireTenantContext = (req: RetailerRequest) => {
  if (!req.organizationId || !req.user) {
    throw new AppError(403, "FORBIDDEN", "Retailer context is required");
  }
  return {
    organizationId: req.organizationId,
    userId: req.user.sub,
  };
};

export const listProducts = async (req: RetailerRequest, res: Response) => {
  const { organizationId } = requireTenantContext(req);
  const filters = res.locals.validated.query as ListProductsQuery;
  const data = await productService.listProducts(organizationId, filters);
  return sendSuccess(res, 200, data);
};

export const getProductById = async (req: RetailerRequest, res: Response) => {
  const { organizationId } = requireTenantContext(req);
  const id = req.params.id as string;
  const data = await productService.getProductById(organizationId, id);
  return sendSuccess(res, 200, data);
};

export const createProduct = async (req: RetailerRequest, res: Response) => {
  const { organizationId, userId } = requireTenantContext(req);
  const data = await productService.createProduct(
    organizationId,
    userId,
    req.body
  );
  return sendSuccess(res, 201, data, "Product created");
};

export const updateProduct = async (req: RetailerRequest, res: Response) => {
  const { organizationId } = requireTenantContext(req);
  const id = req.params.id as string;
  const data = await productService.updateProduct(organizationId, id, req.body);
  return sendSuccess(res, 200, data, "Product updated");
};

export const restockProduct = async (req: RetailerRequest, res: Response) => {
  const { organizationId, userId } = requireTenantContext(req);
  const id = req.params.id as string;
  const data = await productService.restockProduct(
    organizationId,
    id,
    userId,
    req.body
  );
  return sendSuccess(res, 200, data, "Product restocked");
};

export const adjustProductStock = async (
  req: RetailerRequest,
  res: Response
) => {
  const { organizationId, userId } = requireTenantContext(req);
  const id = req.params.id as string;
  const data = await productService.adjustProductStock(
    organizationId,
    id,
    userId,
    req.body
  );
  return sendSuccess(res, 200, data, "Stock adjusted");
};

export const listProductMovements = async (
  req: RetailerRequest,
  res: Response
) => {
  const { organizationId } = requireTenantContext(req);
  const id = req.params.id as string;
  const queryParams = res.locals.validated.query as ListMovementsQuery;
  const data = await productService.listProductMovements(
    organizationId,
    id,
    queryParams
  );
  return sendSuccess(res, 200, data);
};

export const deleteProduct = async (req: RetailerRequest, res: Response) => {
  const { organizationId } = requireTenantContext(req);
  const id = req.params.id as string;
  await productService.deleteProduct(organizationId, id);
  return sendSuccess(res, 200, null, "Product deleted");
};
