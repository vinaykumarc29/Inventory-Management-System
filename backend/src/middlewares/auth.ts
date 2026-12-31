import { Request, Response, NextFunction } from "express";
import { AccessTokenPayload, verifyAccessToken } from "../utils/jwt";
import { AppError } from "../utils/appError";

export interface AuthenticatedRequest extends Request {
  user?: AccessTokenPayload;
}

export const authenticate = (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication token is required");
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication token is required");
  }

  req.user = verifyAccessToken(token);
  next();
};
