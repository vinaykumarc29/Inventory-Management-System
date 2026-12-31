import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/appError";

interface PgError {
  code?: string;
  constraint?: string;
}

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
  }

  // Handle malformed JSON request bodies
  if (err instanceof SyntaxError && "status" in err) {
    return res.status(400).json({
      success: false,
      error: {
        code: "INVALID_JSON",
        message: "Malformed JSON in request body",
      },
    });
  }

  // Handle PostgreSQL unique constraint violations
  const pgErr = err as PgError;
  if (pgErr?.code === "23505") {
    return res.status(409).json({
      success: false,
      error: {
        code: "CONFLICT",
        message: "A record with this value already exists",
      },
    });
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "Something went wrong",
    },
  });
};
