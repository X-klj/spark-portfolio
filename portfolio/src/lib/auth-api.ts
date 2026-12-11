import { site } from "@/data/site";

export type AuthUser = {
  id: number;
  email: string;
  name: string | null;
  role: "user" | "admin" | string;
  emailVerifiedAt: string | null;
  avatarUrl: string | null;
};

type ApiErrorBody = {
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, string[] | string>;
  };
};

export class AuthApiError extends Error {
  status: number;
  code?: string;
  details?: Record<string, string[] | string>;

  constructor(message: string, status = 0, code?: string, details?: Record<string, string[] | string>) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const apiBase = site.authApiUrl.replace(/\/$/, "");

export async function authFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;

  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  try {
    response = await fetch(`${apiBase}${path}`, {
      credentials: "include",
      cache: "no-store",
      ...options,
      headers: {
        ...(options.body && !isFormData ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new AuthApiError("无法连接后端服务，请确认后端已启动");
  }

  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? ((await response.json().catch(() => ({}))) as ApiErrorBody & T)
    : ({} as ApiErrorBody & T);

  if (!response.ok) {
    const error = (body as ApiErrorBody).error;
    throw new AuthApiError(
      error?.message || `请求失败 (${response.status})`,
      response.status,
      error?.code,
      error?.details
    );
  }

  return body as T;
}

export function authErrorMessage(error: unknown): string {
  if (error instanceof AuthApiError) {
    if (error.details) {
      const details = Object.values(error.details).flat().filter(Boolean).join("；");
      if (details) return `${error.message}：${details}`;
    }
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "请求失败，请稍后再试";
}

export function authAssetUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${apiBase}${path}`;
}
