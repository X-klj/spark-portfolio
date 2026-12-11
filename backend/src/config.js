import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  APP_ORIGIN: z.string().default("http://localhost:3200"),
  PUBLIC_API_URL: z.string().url().default("http://localhost:4000"),
  MYSQL_HOST: z.string().default("127.0.0.1"),
  MYSQL_PORT: z.coerce.number().int().positive().default(3306),
  MYSQL_USER: z.string().default("root"),
  MYSQL_PASSWORD: z.string().default("root"),
  MYSQL_DATABASE: z.string().default("spark_portfolio"),
  MYSQL_CONNECTION_LIMIT: z.coerce.number().int().positive().default(10),
  SESSION_COOKIE_NAME: z.string().default("spark_session"),
  SESSION_TTL_DAYS: z.coerce.number().int().positive().default(30),
  VERIFICATION_TTL_HOURS: z.coerce.number().int().positive().default(24),
  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
  SMTP_HOST: z.string().default("smtp.qq.com"),
  SMTP_PORT: z.coerce.number().int().positive().default(465),
  SMTP_SECURE: z.enum(["true", "false"]).default("true").transform((value) => value === "true"),
  SMTP_USER: z.string().default(""),
  SMTP_PASS: z.string().default(""),
  SMTP_FROM: z.string().default("星火 SPARK <no-reply@spark.local>"),
  OTP_SECRET: z.string().min(16).default("dev-otp-secret-change-me"),
  OTP_TTL_MINUTES: z.coerce.number().int().positive().default(10),
  OTP_MAX_ATTEMPTS: z.coerce.number().int().positive().default(5),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const env = parsed.data;
const isProduction = env.NODE_ENV === "production";
const appOrigins = env.APP_ORIGIN.split(",")
  .map((value) => value.trim())
  .filter(Boolean);
const apiOrigin = new URL(env.PUBLIC_API_URL).origin;
const localApiOrigins = [
  `http://localhost:${env.PORT}`,
  `http://127.0.0.1:${env.PORT}`,
];

export const config = {
  ...env,
  isProduction,
  frontendUrl: appOrigins[0] ?? "http://localhost:3200",
  allowedOrigins: [...new Set([...appOrigins, apiOrigin, ...localApiOrigins])],
  sessionTtlMs: env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  verificationTtlMs: env.VERIFICATION_TTL_HOURS * 60 * 60 * 1000,
  otpTtlMs: env.OTP_TTL_MINUTES * 60 * 1000,
  otpMaxAttempts: env.OTP_MAX_ATTEMPTS,
  smtp: {
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
    from: env.SMTP_FROM,
    enabled: Boolean(env.SMTP_USER && env.SMTP_PASS),
  },
  cookie: {
    name: env.SESSION_COOKIE_NAME,
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
    maxAge: env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  },
};
