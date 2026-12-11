import { api, errorMessage, setBusy, setStatus } from "/auth/auth-common.js";

const form = document.querySelector("#registerForm");
const status = document.querySelector("#formStatus");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const password = String(data.get("password") || "");
  const confirmPassword = String(data.get("confirmPassword") || "");

  if (password !== confirmPassword) {
    setStatus(status, "两次输入的密码不一致", "error");
    return;
  }

  const button = form.querySelector("button[type='submit']");
  setBusy(button, true);
  setStatus(status, "正在创建账户…");

  try {
    await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email: String(data.get("email") || "").trim(),
        password,
        name: String(data.get("name") || "").trim() || undefined,
      }),
    });
    form.reset();
    setStatus(
      status,
      "验证邮件已生成。请查收 QQ 邮箱；未配置 SMTP 时请查看后端终端中的验证链接。",
      "success"
    );
    setBusy(button, false);
  } catch (error) {
    setStatus(status, errorMessage(error), "error");
    setBusy(button, false);
  }
});
