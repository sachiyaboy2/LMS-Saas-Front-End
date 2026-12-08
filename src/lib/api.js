/**
 * Small typed-ish API client for the ZAVLEA backend.
 * Every response error is normalised into ApiError so pages can render
 * a stable message and field errors without guessing.
 */

const BASE = "/api";
let activeAcademyId = null;

export function setActiveAcademyId(id) {
  activeAcademyId = id;
}

export class ApiError extends Error {
  constructor({ message, code = "REQUEST_FAILED", status = 0, fields = null }) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}

async function readBody(response) {
  const type = response.headers.get("content-type") || "";
  if (!type.includes("application/json")) return null;
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function normaliseError(response, body) {
  const error = body?.error;
  if (error && typeof error === "object") {
    return new ApiError({
      message: error.message || "Something went wrong.",
      code: error.code || "REQUEST_FAILED",
      status: response.status,
      fields: error.fields || null,
    });
  }
  return new ApiError({
    message: typeof body?.error === "string" ? body.error : "Something went wrong.",
    status: response.status,
  });
}

async function request(path, options = {}) {
  const method = options.method || "GET";
  const headers = { Accept: "application/json", ...options.headers };
  if (activeAcademyId) headers["X-Zavlea-Academy"] = activeAcademyId;
  let body = options.body;

  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  if (method !== "GET" && method !== "HEAD") headers["X-Zavlea"] = "1";

  let response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body,
      credentials: "include",
      signal: AbortSignal.timeout(12000),
    });
  } catch (error) {
    throw new ApiError({
      message: error.name === "TimeoutError"
        ? "The server took too long to respond. Try again."
        : "We could not reach the server. Check that the API is running and try again.",
      code: "NETWORK_ERROR",
      status: 0,
    });
  }

  const payload = await readBody(response);
  if (!response.ok) {
    if (response.status === 401 && path !== "/auth/login" && path !== "/me") {
      window.dispatchEvent(new CustomEvent("zavlea:unauthorized"));
    }
    throw normaliseError(response, payload);
  }
  if (payload === null) {
    throw new ApiError({ message: "The API returned an unexpected response. Check the API connection.", code: "NOT_READY", status: 502 });
  }
  return payload;
}

/** XHR upload so the UI can show real progress for large receipts. */
function upload(path, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${BASE}${path}`);
    xhr.withCredentials = true;
    xhr.setRequestHeader("X-Zavlea", "1");
    if (activeAcademyId) xhr.setRequestHeader("X-Zavlea-Academy", activeAcademyId);
    xhr.responseType = "json";
    xhr.timeout = 60000;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      const body = xhr.response;
      if (xhr.status >= 200 && xhr.status < 300) return resolve(body);
      reject(normaliseError({ status: xhr.status }, body));
    };
    xhr.onerror = () =>
      reject(
        new ApiError({
          message: "Upload failed. Check your connection and try again.",
          code: "NETWORK_ERROR",
        }),
      );
    xhr.ontimeout = () => reject(new ApiError({
      message: "The upload timed out. Check your payment or branding page before retrying.",
      code: "UPLOAD_TIMEOUT",
    }));
    xhr.send(formData);
  });
}

export const api = {
  get: (path) => request(path),
  post: (path, body, headers) => request(path, { method: "POST", body, headers }),
  patch: (path, body) => request(path, { method: "PATCH", body }),
  put: (path, body) => request(path, { method: "PUT", body }),
  del: (path) => request(path, { method: "DELETE" }),
  upload,
};

export default api;
