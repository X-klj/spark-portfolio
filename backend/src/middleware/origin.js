import { config } from "../config.js";
import { HttpError } from "../lib/errors.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function originGuard(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();

  const origin = req.get("origin");
  if (!origin || !config.allowedOrigins.includes(origin)) {
    return next(new HttpError(403, "CSRF_ORIGIN", "请求来源不被允许"));
  }

  return next();
}
