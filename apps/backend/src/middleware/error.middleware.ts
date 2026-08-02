import { Request, Response, NextFunction } from "express";

// Centralized error handler — every controller can throw a plain Error or
// one with a `statusCode` property (see service-layer custom error classes)
// and this converts it into a consistent JSON response instead of leaking
// stack traces to the client.
export function errorHandler(
  err: Error & { statusCode?: number },
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    // eslint-disable-next-line no-console
    console.error(err);
  }
  res.status(statusCode).json({ error: err.message || "Internal server error" });
}

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: "Route not found" });
}
