import { CookieOptions, Response } from "express";
import { env } from "../config/env";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: "lax",
  path: "/",
};

export const setAuthCookie = (res: Response, token: string) => {
  res.cookie(env.cookieName, token, {
    ...baseCookieOptions,
    maxAge: SEVEN_DAYS_MS,
  });
};

export const clearAuthCookie = (res: Response) => {
  res.clearCookie(env.cookieName, baseCookieOptions);
};
