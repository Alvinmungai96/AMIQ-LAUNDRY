// src/api.js
// All backend calls live here. Import what you need in any component.

const BASE = "http://localhost:5050/api";

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function getToken() {
  return localStorage.getItem("amiq_token");
}

function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`,
  };
}

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

// ─── AUTH ──────────────────────────────────────────────────────────────────────
export async function apiSignup({ full_name, email, password, role }) {
  const res = await fetch(`${BASE}/auth/signup`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ full_name, email, password, role }),
  });
  const data = await handleResponse(res);
  // Save token and user to localStorage
  localStorage.setItem("amiq_token", data.token);
  localStorage.setItem("amiq_user",  JSON.stringify(data.user));
  return data; // { token, user }
}

export async function apiLogin({ email, password }) {
  const res = await fetch(`${BASE}/auth/login`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ email, password }),
  });
  const data = await handleResponse(res);
  localStorage.setItem("amiq_token", data.token);
  localStorage.setItem("amiq_user",  JSON.stringify(data.user));
  return data; // { token, user }
}

export function apiLogout() {
  localStorage.removeItem("amiq_token");
  localStorage.removeItem("amiq_user");
}

export function getStoredUser() {
  const raw = localStorage.getItem("amiq_user");
  return raw ? JSON.parse(raw) : null;
}

// ─── USER PROFILE ─────────────────────────────────────────────────────────────
export async function apiGetMe() {
  const res = await fetch(`${BASE}/users/me`, { headers: authHeaders() });
  return handleResponse(res); // { user }
}

export async function apiUpdateMe({ full_name, phone, address }) {
  const res = await fetch(`${BASE}/users/me`, {
    method:  "PATCH",
    headers: authHeaders(),
    body:    JSON.stringify({ full_name, phone, address }),
  });
  return handleResponse(res); // { user }
}

export async function apiChangePassword({ current_password, new_password }) {
  const res = await fetch(`${BASE}/users/me/password`, {
    method:  "PATCH",
    headers: authHeaders(),
    body:    JSON.stringify({ current_password, new_password }),
  });
  return handleResponse(res);
}

// ─── ORDERS ───────────────────────────────────────────────────────────────────
export async function apiGetOrders() {
  const res = await fetch(`${BASE}/orders`, { headers: authHeaders() });
  return handleResponse(res); // { orders }
}

export async function apiPlaceOrder({ service, items, pickup_date, pickup_time, address, instructions, price }) {
  const res = await fetch(`${BASE}/orders`, {
    method:  "POST",
    headers: authHeaders(),
    body:    JSON.stringify({ service, items, pickup_date, pickup_time, address, instructions, price }),
  });
  return handleResponse(res); // { order }
}

// ─── ADMIN ────────────────────────────────────────────────────────────────────
export async function apiGetAllUsers() {
  const res = await fetch(`${BASE}/users`, { headers: authHeaders() });
  return handleResponse(res); // { users }
}

export async function apiUpdateOrderStatus(orderId, status) {
  const res = await fetch(`${BASE}/orders/${orderId}/status`, {
    method:  "PATCH",
    headers: authHeaders(),
    body:    JSON.stringify({ status }),
  });
  return handleResponse(res);
}
// ─── M-PESA ───────────────────────────────────────────────────────────────────
export async function apiMpesaPay({ phone, order_id }) {
  const res = await fetch(`${BASE}/mpesa/stk-push`, {
    method:  "POST",
    headers: authHeaders(),
    body:    JSON.stringify({ phone, order_id }),
  });
  return handleResponse(res);
}

export async function apiCheckPaymentStatus(checkoutRequestId) {
  const res = await fetch(`${BASE}/mpesa/status/${checkoutRequestId}`, {
    headers: authHeaders(),
  });
  return handleResponse(res);
}