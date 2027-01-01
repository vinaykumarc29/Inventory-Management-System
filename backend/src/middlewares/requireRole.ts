import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./auth";
import { AppError } from "../utils/appError";

export const requireRole =
  (...allowedRoles: Array<"ADMIN" | "USER">) =>
  (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication required");
    }

    if (!allowedRoles.includes(req.user.platformRole)) {
      throw new AppError(
        403,
        "FORBIDDEN",
        "You do not have permission to perform this action"
      );
    }

    next();
  };
