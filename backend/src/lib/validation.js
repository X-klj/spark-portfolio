import { z } from "zod";
import { HttpError } from "./errors.js";

export const emailSchema = z
  .string()
  .trim()
  .email("请输入有效的邮箱地址")
  .max(255)
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, "密码至少需要 8 个字符")
  .max(72, "密码不能超过 72 个字符");

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  name: z.string().trim().min(1).max(80).optional(),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(72),
});

export const resendSchema = z.object({
  email: emailSchema,
});

export function parse(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new HttpError(
      400,
      "VALIDATION_ERROR",
      "请求参数不正确",
      result.error.flatten().fieldErrors
    );
  }
  return result.data;
}

export const requestCodeSchema = z.object({
  email: emailSchema,
});

export const loginCodeSchema = z.object({
  email: emailSchema,
  code: z.string().trim().regex(/^\d{6}$/, "请输入 6 位验证码"),
});

export const profileSchema = z.object({
  name: z.string().trim().max(80, "称呼不能超过 80 个字符"),
});
