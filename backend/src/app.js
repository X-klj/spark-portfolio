import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { config } from "./config.js";
import { query } from "./db.js";
import { asyncHandler } from "./lib/async-handler.js";
import { HttpError } from "./lib/errors.js";
import { originGuard } from "./middleware/origin.js";
import { uploadsDir } from "./lib/upload.js";
import authRoutes from "./routes/auth.js";
import worksRoutes from "./routes/works.js";
import usersRoutes from "./routes/users.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, "../public");
const authDir = path.join(publicDir, "auth");

export const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    // Local HTTP auth pages: HSTS/CSP upgrade directives are not useful in dev.
    contentSecurityPolicy: config.isProduction ? undefined : false,
  })
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || config.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new HttpError(403, "CORS_ORIGIN", "请求来源不被允许"));
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
    maxAge: 86400,
  })
);

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use(originGuard);

app.use(
  "/uploads",
  express.static(uploadsDir, {
    maxAge: config.isProduction ? "7d" : 0,
  })
);

app.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: { code: "RATE_LIMITED", message: "请求过于频繁，请稍后再试" } },
  })
);

// Auth UI served by the backend itself.
app.use(
  "/auth",
  express.static(authDir, {
    maxAge: config.isProduction ? "1h" : 0,
    index: false,
  })
);

app.get("/", (req, res) => {
  res.redirect(config.frontendUrl);
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(authDir, "login.html"));
});

app.get("/register", (req, res) => {
  res.sendFile(path.join(authDir, "register.html"));
});

app.get("/account", (req, res) => {
  res.sendFile(path.join(authDir, "account.html"));
});

app.get("/verify-email", (req, res) => {
  res.sendFile(path.join(authDir, "verify-email.html"));
});

app.get(
  "/api/health",
  asyncHandler(async (req, res) => {
    await query("SELECT 1");
    res.json({ ok: true, service: "spark-backend", time: new Date().toISOString() });
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/works", worksRoutes);
app.use("/api/users", usersRoutes);

app.use((req, res, next) => {
  next(new HttpError(404, "NOT_FOUND", "接口不存在"));
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof HttpError) {
    return res.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    });
  }

  if (error?.type === "entity.parse.failed") {
    return res.status(400).json({
      error: { code: "INVALID_JSON", message: "请求体不是有效 JSON" },
    });
  }

  if (error?.name === "MulterError") {
    return res.status(400).json({
      error: {
        code: error.code || "UPLOAD_ERROR",
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "头像不能超过 2MB"
            : "头像上传失败",
      },
    });
  }

  console.error("[error]", req.method, req.originalUrl, error);
  return res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "服务器内部错误" },
  });
});
