import { api, errorMessage, setBusy, setStatus } from "/auth/auth-common.js";

const form = document.querySelector("#loginForm");
const status = document.querySelector("#formStatus");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const button = form.querySelector("button[type='submit']");
  setBusy(button, true);
  setStatus(status, "正在登录…");

  try {
    await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: String(data.get("email") || "").trim(),
        password: String(data.get("password") || ""),
      }),
    });
    setStatus(status, "登录成功，正在进入档案…", "success");
    window.location.assign("/account");
  } catch (error) {
    setStatus(status, errorMessage(error), "error");
    setBusy(button, false);
  }
});
