import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { query } from "./lib/db";
import { errorHandler } from "./middlewares/errorHandler";
import apiV1Routes from "./routes/index";
import { AppError } from "./utils/appError";

const app = express();

app.use(
  cors({
    origin: env.corsOrigin,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());

app.get("/health", async (_req, res) => {
  try {
    await query("SELECT 1");
    res.status(200).json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Database health check failed:", error);
    res.status(503).json({ status: "error", database: "disconnected" });
  }
});

app.use("/api/v1", apiV1Routes);

app.use((_req, _res, next) => {
  next(new AppError(404, "NOT_FOUND", "Route not found"));
});

app.use(errorHandler);

export default app;
