import { api, errorMessage, setBusy, setStatus } from "/auth/auth-common.js";

const codeForm = document.querySelector("#codeLoginForm");
const passwordForm = document.querySelector("#passwordLoginForm");
const codeStatus = document.querySelector("#codeStatus");
const passwordStatus = document.querySelector("#passwordStatus");
const sendButton = document.querySelector("#sendCodeButton");
const modeButtons = Array.from(document.querySelectorAll("[data-mode]"));

let countdownTimer = null;
let countdown = 0;

function setMode(mode) {
  for (const button of modeButtons) {
    const active = button.dataset.mode === mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  }
  codeForm.hidden = mode !== "code";
  passwordForm.hidden = mode !== "password";
}

function stopCountdown() {
  if (countdownTimer) clearInterval(countdownTimer);
  countdownTimer = null;
}

function setSendButton() {
  if (countdown > 0) {
    sendButton.textContent = `重新发送 ${countdown}s`;
    sendButton.disabled = true;
  } else {
    sendButton.textContent = "发送验证码";
    sendButton.disabled = false;
  }
}

function startCountdown(seconds = 60) {
  stopCountdown();
  countdown = seconds;
  setSendButton();
  countdownTimer = setInterval(() => {
    countdown -= 1;
    if (countdown <= 0) {
      stopCountdown();
      countdown = 0;
    }
    setSendButton();
  }, 1000);
}

for (const button of modeButtons) {
  button.addEventListener("click", () => setMode(button.dataset.mode));
}

sendButton.addEventListener("click", async () => {
  const emailInput = codeForm.elements.namedItem("email");
  if (!emailInput.reportValidity()) return;

  sendButton.disabled = true;
  sendButton.textContent = "发送中…";
  setStatus(codeStatus, "正在发送验证码…");

  try {
    await api("/api/auth/request-code", {
      method: "POST",
      body: JSON.stringify({ email: emailInput.value.trim() }),
    });
    setStatus(
      codeStatus,
      "如果邮箱已注册，验证码已发送。未配置 SMTP 时请查看后端终端。",
      "success"
    );
    startCountdown(60);
  } catch (error) {
    setStatus(codeStatus, errorMessage(error), "error");
    sendButton.disabled = false;
    sendButton.textContent = "发送验证码";
  }
});

codeForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!codeForm.reportValidity()) return;

  const data = new FormData(codeForm);
  const button = codeForm.querySelector("button[type='submit']");
  setBusy(button, true);
  setStatus(codeStatus, "正在验证验证码…");

  try {
    await api("/api/auth/login-code", {
      method: "POST",
      body: JSON.stringify({
        email: String(data.get("email") || "").trim(),
        code: String(data.get("code") || "").trim(),
      }),
    });
    setStatus(codeStatus, "登录成功，正在进入档案…", "success");
    window.location.assign("/account");
  } catch (error) {
    setStatus(codeStatus, errorMessage(error), "error");
    setBusy(button, false);
  }
});

passwordForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!passwordForm.reportValidity()) return;

  const data = new FormData(passwordForm);
  const button = passwordForm.querySelector("button[type='submit']");
  setBusy(button, true);
  setStatus(passwordStatus, "正在登录…");

  try {
    await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: String(data.get("email") || "").trim(),
        password: String(data.get("password") || ""),
      }),
    });
    setStatus(passwordStatus, "登录成功，正在进入档案…", "success");
    window.location.assign("/account");
  } catch (error) {
    setStatus(passwordStatus, errorMessage(error), "error");
    setBusy(button, false);
  }
});
