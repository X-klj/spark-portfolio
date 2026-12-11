import { config } from "../config.js";

export async function sendVerificationEmail({ to, token, name }) {
  const url = new URL("/api/auth/verify-email", config.PUBLIC_API_URL);
  url.searchParams.set("token", token);

  console.log("\n============================================================");
  console.log("[email] 星火 SPARK — 邮箱验证");
  console.log(`To: ${to}`);
  console.log(`Name: ${name || "未填写"}`);
  console.log(`Link: ${url.toString()}`);
  console.log("============================================================\n");

  return { link: url.toString() };
}
