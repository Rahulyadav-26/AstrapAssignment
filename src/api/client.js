const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function getAuthHeaders() {
  const token = localStorage.getItem("sb_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...getAuthHeaders(),
    ...(options.headers || {}),
  };
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });
  if (!res.ok) {
    let message = "Request failed";
    try {
      const err = await res.json();
      message = err.message || message;
    } catch (_) {}
    throw new Error(message);
  }
  // 204 No Content
  if (res.status === 204) return null;
  return res.json();
}

// Auth
export async function signUp({ name, email, password }) {
  const data = await apiRequest("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
  localStorage.setItem("sb_token", data.token);
  localStorage.setItem("sb_user", JSON.stringify(data.user));
  return data.user;
}

export async function signIn({ email, password }) {
  const data = await apiRequest("/api/auth/signin", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  localStorage.setItem("sb_token", data.token);
  localStorage.setItem("sb_user", JSON.stringify(data.user));
  return data.user;
}

// Items
export function fetchItems(params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/api/items${query ? `?${query}` : ""}`);
}

// Cart
export function fetchCart() {
  return apiRequest("/api/cart");
}

export function addToCartApi({ itemId, quantity = 1 }) {
  return apiRequest("/api/cart", {
    method: "POST",
    body: JSON.stringify({ itemId, quantity }),
  });
}

export function updateCartItemApi({ itemId, quantity }) {
  return apiRequest(`/api/cart/${itemId}`, {
    method: "PUT",
    body: JSON.stringify({ quantity }),
  });
}

export function deleteCartItemApi(itemId) {
  return apiRequest(`/api/cart/${itemId}`, { method: "DELETE" });
}


