export async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      credentials: "include",
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
  } catch {
    const error = new Error("无法连接后端服务，请确认服务已启动");
    error.code = "NETWORK_ERROR";
    throw error;
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json().catch(() => ({}))
    : {};

  if (!response.ok) {
    const error = new Error(data?.error?.message || `请求失败 (${response.status})`);
    error.status = response.status;
    error.code = data?.error?.code;
    error.details = data?.error?.details;
    throw error;
  }

  return data;
}

export function setStatus(element, message, state = "") {
  if (!element) return;
  element.textContent = message;
  if (state) element.dataset.state = state;
  else delete element.dataset.state;
}

export function setBusy(button, busy) {
  if (!button) return;
  const label = button.querySelector("span");
  if (busy) {
    button.dataset.originalLabel = label?.textContent || "";
    button.disabled = true;
    if (label) label.textContent = "处理中…";
  } else {
    button.disabled = false;
    if (label && button.dataset.originalLabel) {
      label.textContent = button.dataset.originalLabel;
    }
  }
}

export function errorMessage(error) {
  if (error?.details && typeof error.details === "object") {
    const details = Object.values(error.details).flat().filter(Boolean).join("；");
    if (details) return `${error.message}：${details}`;
  }
  return error?.message || "请求失败，请稍后再试";
}
