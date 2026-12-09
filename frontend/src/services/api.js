const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

let isRefreshing = false;
let refreshPromise = null;

function getStoredToken() {
  const raw = localStorage.getItem("token");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

async function refreshAccessToken() {
  if (!isRefreshing) {
    isRefreshing = true;

    refreshPromise = fetch(`${BASE_URL}/api/users/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Refresh failed");
        const data = await res.json();

        localStorage.setItem("token", JSON.stringify(data.token));
        if (data.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
        }

        window.dispatchEvent(
          new CustomEvent("auth:token-refreshed", { detail: data }),
        );

        return data.token;
      })
      .finally(() => {
        isRefreshing = false;
      });
  }

  return refreshPromise;
}

export async function api(
  method,
  endpoint,
  { body, headers, _retry = false, ...customConfig } = {},
) {
  const token = getStoredToken();
  const isFormData = body instanceof FormData;

  const config = {
    method: method,
    credentials: "include",
    ...customConfig,
    headers: {
      ...(!isFormData && { "Content-Type": "application/json" }),
      ...(token &&
        !headers?.Authorization && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
  };

  if (body) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}/api${endpoint}`, config);

  const isAuthRoute =
    endpoint.includes("/login") ||
    endpoint.includes("/refresh") ||
    endpoint.includes("/logout");

  if (response.status === 401 && !_retry && !isAuthRoute) {
    try {
      const newToken = await refreshAccessToken();

      return api(method, endpoint, {
        body,
        ...customConfig,
        headers: {
          ...headers,
          Authorization: `Bearer ${newToken}`,
        },
        _retry: true,
      });
    } catch {
      window.dispatchEvent(new Event("auth:session-expired"));
      throw new Error("Sua sessão expirou. Faça login novamente.");
    }
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || data?.error || "Erro na requisição");
  }

  return data;
}
