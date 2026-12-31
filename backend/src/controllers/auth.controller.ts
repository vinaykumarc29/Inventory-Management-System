import { Request, Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth";
import * as authService from "../services/auth.service";
import { AppError } from "../utils/appError";
import { sendSuccess } from "../utils/response";

export const register = async (req: Request, res: Response) => {
  const result = await authService.register(req.body);
  return sendSuccess(
    res,
    201,
    result,
    "Registration submitted and pending admin approval"
  );
};

export const login = async (req: Request, res: Response) => {
  const result = await authService.login(req.body);
  return sendSuccess(res, 200, result, "Login successful");
};

export const me = async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }
  const result = await authService.getMe(req.user.sub);
  return sendSuccess(res, 200, result);
};
