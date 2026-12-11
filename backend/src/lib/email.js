import nodemailer from "nodemailer";
import { config } from "../config.js";

let transporter;

function getTransporter() {
  if (!config.smtp.enabled) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }
  return transporter;
}

async function sendMail({ to, subject, text, html }) {
  const mailer = getTransporter();
  if (!mailer) return false;

  try {
    await mailer.sendMail({
      from: config.smtp.from,
      to,
      subject,
      text,
      html,
    });
    return true;
  } catch (error) {
    console.error("[email] send failed:", error.message);
    return false;
  }
}

export async function sendVerificationEmail({ to, token, name }) {
  const url = new URL("/verify-email", config.PUBLIC_API_URL);
  url.searchParams.set("token", token);
  const link = url.toString();
  const subject = "星火 SPARK — 邮箱验证";
  const text = [
    `${name || "你好"}，`,
    "",
    "请点击下面的链接验证你的邮箱：",
    link,
    "",
    `链接将在 ${config.VERIFICATION_TTL_HOURS} 小时后失效。`,
  ].join("\n");
  const html = `
    <p>${name || "你好"}，</p>
    <p>请点击下面的链接验证你的邮箱：</p>
    <p><a href="${link}">${link}</a></p>
    <p>链接将在 ${config.VERIFICATION_TTL_HOURS} 小时后失效。</p>
  `;

  const sent = await sendMail({ to, subject, text, html });
  if (!sent) {
    console.log("\n============================================================");
    console.log("[email:console] 星火 SPARK — 邮箱验证");
    console.log(`To: ${to}`);
    console.log(`Name: ${name || "未填写"}`);
    console.log(`Link: ${link}`);
    console.log("============================================================\n");
  }

  return { link, sent };
}

export async function sendLoginCodeEmail({ to, code, name }) {
  const subject = "星火 SPARK — 登录验证码";
  const text = [
    `${name || "你好"}，`,
    "",
    `你的登录验证码是：${code}`,
    `验证码将在 ${config.OTP_TTL_MINUTES} 分钟内有效。`,
    "如果不是你本人操作，请忽略这封邮件。",
  ].join("\n");
  const html = `
    <p>${name || "你好"}，</p>
    <p>你的登录验证码是：</p>
    <p style="font-size: 28px; letter-spacing: 8px; font-weight: 600;">${code}</p>
    <p>验证码将在 ${config.OTP_TTL_MINUTES} 分钟内有效。</p>
    <p>如果不是你本人操作，请忽略这封邮件。</p>
  `;

  const sent = await sendMail({ to, subject, text, html });
  if (!sent) {
    console.log("\n============================================================");
    console.log("[email:console] 星火 SPARK — 登录验证码");
    console.log(`To: ${to}`);
    console.log(`Name: ${name || "未填写"}`);
    console.log(`Code: ${code}`);
    console.log(`Expires: ${config.OTP_TTL_MINUTES} minutes`);
    console.log("============================================================\n");
  }

  return { sent };
}
