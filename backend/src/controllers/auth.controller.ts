import { Request, Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth";
import * as authService from "../services/auth.service";
import { AppError } from "../utils/appError";
import { clearAuthCookie, setAuthCookie } from "../utils/cookie";
import { sendSuccess } from "../utils/response";

export const register = async (req: Request, res: Response) => {
  const { user, organization, accessToken } = await authService.register(
    req.body
  );
  setAuthCookie(res, accessToken);
  return sendSuccess(
    res,
    201,
    { user, organization },
    "Registration submitted and pending admin approval"
  );
};

export const login = async (req: Request, res: Response) => {
  const { user, organization, accessToken } = await authService.login(req.body);
  setAuthCookie(res, accessToken);
  return sendSuccess(res, 200, { user, organization }, "Login successful");
};

export const logout = async (_req: Request, res: Response) => {
  clearAuthCookie(res);
  return sendSuccess(res, 200, null, "Logged out successfully");
};

export const me = async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }
  const result = await authService.getMe(req.user.sub);
  return sendSuccess(res, 200, result);
};
