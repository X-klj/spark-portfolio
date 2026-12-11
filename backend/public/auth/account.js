import { api, errorMessage, setBusy, setStatus } from "/auth/auth-common.js";

const greeting = document.querySelector("#accountGreeting");
const email = document.querySelector("#accountEmail");
const name = document.querySelector("#accountName");
const role = document.querySelector("#accountRole");
const verified = document.querySelector("#accountVerified");
const status = document.querySelector("#accountStatus");
const logoutButton = document.querySelector("#logoutButton");

async function loadAccount() {
  try {
    const data = await api("/api/auth/me");
    const user = data.user;
    greeting.textContent = `你好，${user.name || user.email}。`;
    email.textContent = user.email;
    name.textContent = user.name || "未填写";
    role.textContent = user.role === "admin" ? "管理员" : "用户";
    verified.textContent = user.emailVerifiedAt ? "已验证" : "未验证";
  } catch (error) {
    if (error.status === 401) {
      window.location.replace("/login");
      return;
    }
    setStatus(status, errorMessage(error), "error");
  }
}

logoutButton.addEventListener("click", async () => {
  setBusy(logoutButton, true);
  setStatus(status, "正在退出…");
  try {
    await api("/api/auth/logout", { method: "POST" });
    window.location.replace("/login");
  } catch (error) {
    setStatus(status, errorMessage(error), "error");
    setBusy(logoutButton, false);
  }
});

loadAccount();
