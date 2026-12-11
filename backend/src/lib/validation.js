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

export const workCreateSchema = z.object({
  slug: z
    .string()
    .trim()
    .max(128)
    .regex(/^[a-z0-9-]+$/, "slug 只能包含小写字母、数字和连字符")
    .optional(),
  title: z.string().trim().min(1, "请填写作品标题").max(160),
  titleEn: z.string().trim().max(160).optional(),
  year: z.coerce.number().int().min(1900).max(2100),
  type: z.enum(["image", "video", "series"]),
  aspect: z.enum(["portrait", "landscape", "square"]),
  summary: z.string().trim().min(1, "请填写作品摘要").max(500),
  description: z.string().trim().max(10000).optional(),
  prompt: z.string().trim().max(10000).optional(),
  tags: z.string().trim().max(2000).optional(),
  tools: z.string().trim().max(2000).optional(),
  featured: z.enum(["true", "false", "1", "0"]).optional(),
  credits: z.string().trim().max(255).optional(),
  coverAlt: z.string().trim().max(500).optional(),
});
