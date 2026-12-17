// In production the frontend and backend are served from the same address, so "/api" just works.
// Set VITE_API_URL only if your backend is hosted on a different address.
const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "") + "/api";
const TOKEN_KEY = "scheme_finder_token";

export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (t) => {
    try {
      localStorage.setItem(TOKEN_KEY, t);
    } catch {
      /* storage blocked */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* storage blocked */
    }
  },
};

async function request(path, { method = "GET", body } = {}) {
  const token = tokenStore.get();
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Please check your internet and try again.");
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON response */
  }

  if (!res.ok) {
    // A 401 on a protected call means the saved token is no longer valid: log the user out.
    if (res.status === 401 && token && !path.startsWith("/auth/login")) {
      tokenStore.clear();
      window.dispatchEvent(new CustomEvent("auth:expired", { detail: data.message }));
    }
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  register: (form) => request("/auth/register", { method: "POST", body: form }),
  login: (form) => request("/auth/login", { method: "POST", body: form }),
  me: () => request("/auth/me"),
  options: () => request("/schemes/options"),
  checkSchemes: (form) => request("/schemes/check", { method: "POST", body: form }),
};
