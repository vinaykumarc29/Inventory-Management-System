import { NextFunction, Response } from "express";
import { query } from "../lib/db";
import { AppError } from "../utils/appError";
import { AuthenticatedRequest } from "./auth";

export interface RetailerRequest extends AuthenticatedRequest {
  organizationId?: string;
  organizationRole?: "OWNER" | "MANAGER" | "EMPLOYEE";
}

interface MembershipRow {
  organization_id: string;
  member_role: "OWNER" | "MANAGER" | "EMPLOYEE";
  org_status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
}

export const requireApprovedRetailer = async (
  req: RetailerRequest,
  _res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }

  if (req.user.platformRole !== "USER") {
    throw new AppError(
      403,
      "FORBIDDEN",
      "This resource is restricted to retailer accounts"
    );
  }

  const { rows } = await query<MembershipRow>(
    `SELECT
       om.organization_id,
       om.role AS member_role,
       o.status AS org_status
     FROM organization_members om
     INNER JOIN organizations o ON o.id = om.organization_id
     WHERE om.user_id = $1 AND om.status = 'ACTIVE'
     ORDER BY om.joined_at ASC
     LIMIT 1`,
    [req.user.sub]
  );

  const membership = rows[0];
  if (!membership) {
    throw new AppError(
      403,
      "ORGANIZATION_NOT_FOUND",
      "No active organization membership found for this user"
    );
  }

  if (membership.org_status !== "APPROVED") {
    throw new AppError(
      403,
      "ORGANIZATION_NOT_APPROVED",
      `Organization must be approved to access inventory (current status: ${membership.org_status})`
    );
  }

  req.organizationId = membership.organization_id;
  req.organizationRole = membership.member_role;
  next();
};
