import { Request, Response, NextFunction } from "express";
import { env } from "../config/env";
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
  const cookieToken = req.cookies?.[env.cookieName] as string | undefined;
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined;

  const token = cookieToken || bearerToken;

  if (!token) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication token is required");
  }

  req.user = verifyAccessToken(token);
  next();
};
