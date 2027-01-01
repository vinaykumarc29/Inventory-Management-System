import { Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth";
import * as adminService from "../services/admin.service";
import { AppError } from "../utils/appError";
import { sendSuccess } from "../utils/response";
import { ListOrganizationsQuery } from "../validators/admin.validator";

export const getDashboard = async (
  _req: AuthenticatedRequest,
  res: Response
) => {
  const data = await adminService.getDashboard();
  return sendSuccess(res, 200, data);
};

export const listOrganizations = async (
  _req: AuthenticatedRequest,
  res: Response
) => {
  const queryParams = res.locals.validated.query as ListOrganizationsQuery;
  const data = await adminService.listOrganizations(queryParams);
  return sendSuccess(res, 200, data);
};

export const getOrganizationById = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const id = req.params.id as string;
  const data = await adminService.getOrganizationById(id);
  return sendSuccess(res, 200, data);
};

export const approveOrganization = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  if (!req.user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }
  const id = req.params.id as string;
  const data = await adminService.approveOrganization(id, req.user.sub);
  return sendSuccess(res, 200, data, "Retailer organization approved");
};

export const rejectOrganization = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  if (!req.user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }
  const id = req.params.id as string;
  const { rejectionReason } = req.body as { rejectionReason: string };
  const data = await adminService.rejectOrganization(
    id,
    req.user.sub,
    rejectionReason
  );
  return sendSuccess(res, 200, data, "Retailer organization rejected");
};

export const suspendOrganization = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const id = req.params.id as string;
  const data = await adminService.suspendOrganization(id);
  return sendSuccess(res, 200, data, "Retailer organization suspended");
};

export const reactivateOrganization = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const id = req.params.id as string;
  const data = await adminService.reactivateOrganization(id);
  return sendSuccess(res, 200, data, "Retailer organization reactivated");
};
