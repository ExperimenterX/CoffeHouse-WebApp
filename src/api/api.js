const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8888";
const SESSION_KEY = "coffeehouse.session";

// sessionStorage: the sign-in ends when the tab closes.
export function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export function saveSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

async function request(path, { method = "GET", body } = {}) {
  const headers = {};
  const session = getSession();
  if (session) headers.Authorization = `Bearer ${session.access_token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (response.ok) return data;

  if (response.status === 401 && session) {
    clearSession();
    window.location.assign("/login");
  }
  const detail = data?.detail;
  const message = Array.isArray(detail)
    ? detail.map((e) => `${e.loc?.at(-1)}: ${e.msg}`).join("; ")
    : detail || `Request failed (${response.status})`;
  throw new Error(message);
}

const post = (path, body) => request(path, { method: "POST", body });
const patch = (path, body) => request(path, { method: "PATCH", body });
const put = (path, body) => request(path, { method: "PUT", body });
const del = (path) => request(path, { method: "DELETE" });
const id = encodeURIComponent;

export const api = {
  menu: (glutenFree) => request(`/menuitems${glutenFree ? "?gluten_free=true" : ""}`),
  onShift: () => request("/on-shift"),
  createOrder: (order) => post("/orders", order),
  trackOrder: (token) => request(`/orders/track/${id(token)}`),
  payOrder: (token, payment_method) => post(`/orders/track/${id(token)}/pay`, { payment_method }),
  cancelOrder: (token) => post(`/orders/track/${id(token)}/cancel`),
  ask: (question) => post("/assistant/ask", { question }),

  login: (email, password) => post("/auth/login", { email, password }),
  changePassword: (current_password, new_password) =>
    post("/auth/change-password", { current_password, new_password }),

  queue: () => request("/orders/queue"),
  setOrderStatus: (orderId, status) => patch(`/orders/${orderId}/status`, { status }),
  inventory: () => request("/inventory"),
  restockRequests: () => request("/restock-requests"),
  requestRestock: (body) => post("/restock-requests", body),
  mySchedule: () => request("/me/schedule"),

  baristas: () => request("/baristas"),
  managers: () => request("/managers"),
  enroll: (employee) => post("/employees", employee),
  updateEmployee: (ssn, changes) => patch(`/employees/${id(ssn)}`, changes),
  deactivate: (ssn) => del(`/employees/${id(ssn)}`),
  resetCredentials: (ssn) => post(`/employees/${id(ssn)}/credentials`),
  setSchedule: (ssn, schedule) => put(`/employees/${id(ssn)}/schedule`, schedule),
  hours: (start, end) => request(`/schedules/hours?start_date=${start}&end_date=${end}`),

  refill: (item_name, quantity) => post("/refill", { item_name, quantity }),
  reviewRestock: (requestId, action) => patch(`/restock-requests/${requestId}`, { action }),
  promotions: () => request("/promotions"),
  createPromotion: (promotion) => post("/promotions", promotion),
  togglePromotion: (promoId, is_active) => patch(`/promotions/${promoId}`, { is_active }),
  setDietary: (name, flags) => patch(`/menuitems/${id(name)}/dietary`, flags),
  dashboard: () => request("/reports/dashboard"),
};
