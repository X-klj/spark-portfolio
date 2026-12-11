import { api, errorMessage } from "/auth/auth-common.js";

const mark = document.querySelector("#resultMark");
const title = document.querySelector("#resultTitle");
const text = document.querySelector("#resultText");
const params = new URLSearchParams(window.location.search);
const token = params.get("token");

async function verify() {
  if (!token) {
    mark.textContent = "!";
    title.textContent = "验证链接无效";
    text.textContent = "缺少验证 token，请重新发送验证邮件。";
    return;
  }

  try {
    await api(`/api/auth/verify-email?token=${encodeURIComponent(token)}`);
    mark.textContent = "✓";
    title.textContent = "邮箱验证成功";
    text.textContent = "你的邮箱已经验证，现在可以使用邮箱和密码登录。";
  } catch (error) {
    mark.textContent = "!";
    title.textContent = "验证失败";
    text.textContent = errorMessage(error);
  }
}

verify();
