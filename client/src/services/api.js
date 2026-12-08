const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? options.headers || {}
    : { "Content-Type": "application/json", ...(options.headers || {}) };

  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...options,
    headers
  });

  if (!response.ok) {
    let errMsg = `Request failed (${response.status})`;
    try {
      const payload = await response.json();
      if (payload?.details?.length) {
        errMsg = payload.details.map((d) => d.message).join(" ");
      } else if (payload?.error) {
        errMsg = payload.error;
      }
    } catch {
      // ignore non-JSON error
    }
    const err = new Error(errMsg);
    err.status = response.status;
    throw err;
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response;
}

function withQuery(path, params = {}) {
  const clean = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") clean[k] = String(v);
  }
  const qs = new URLSearchParams(clean).toString();
  return `${path}${qs ? `?${qs}` : ""}`;
}

export const publicApi = {
  getBootstrap: () => request("/site"),
  getServices: (params = {}) => request(withQuery("/services", params)),
  getProducts: () => request("/products"),
  getPortfolio: (params = {}) =>
    typeof params === "string"
      ? request(withQuery("/portfolio", params !== "All" ? { category: params } : {}))
      : request(withQuery("/portfolio", params)),
  submitEnquiry: (payload) =>
    request("/enquiries", { method: "POST", body: JSON.stringify(payload) }),
  submitQuotation: (payload) =>
    request("/quotations", { method: "POST", body: JSON.stringify(payload) })
};

export const authApi = {
  login: (credentials) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(credentials) }),
  logout: () => request("/auth/logout", { method: "POST" }),
  me: () => request("/auth/me"),
  changePassword: (payload) =>
    request("/auth/password", { method: "POST", body: JSON.stringify(payload) })
};

export const adminApi = {
  getDashboard: () => request("/admin/dashboard"),
  listEnquiries: (params = {}) => request(withQuery("/admin/enquiries", params)),
  updateEnquiry: (id, payload) =>
    request(`/admin/enquiries/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  listQuotations: (params = {}) => request(withQuery("/admin/quotations", params)),
  updateQuotation: (id, payload) =>
    request(`/admin/quotations/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  getQuotationPdfUrl: (id) => `${API_BASE}/admin/quotations/${id}/pdf`,
  listServices: () => request("/admin/services"),
  createService: (payload) =>
    request("/admin/services", { method: "POST", body: JSON.stringify(payload) }),
  updateService: (id, payload) =>
    request(`/admin/services/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteService: (id) => request(`/admin/services/${id}`, { method: "DELETE" }),
  listProducts: () => request("/admin/products"),
  createProduct: (payload) =>
    request("/admin/products", { method: "POST", body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/admin/products/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteProduct: (id) => request(`/admin/products/${id}`, { method: "DELETE" }),
  uploadProductScreenshot: (id, file) => {
    const fd = new FormData();
    fd.append("image", file);
    return request(`/admin/products/${id}/screenshot`, { method: "POST", body: fd });
  },
  listPortfolio: () => request("/admin/portfolio"),
  createPortfolio: (payload) =>
    request("/admin/portfolio", { method: "POST", body: JSON.stringify(payload) }),
  updatePortfolio: (id, payload) =>
    request(`/admin/portfolio/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deletePortfolio: (id) => request(`/admin/portfolio/${id}`, { method: "DELETE" }),
  uploadPortfolioImage: (id, file, caption = "") => {
    const fd = new FormData();
    fd.append("image", file);
    if (caption) fd.append("caption", caption);
    return request(`/admin/portfolio/${id}/images`, { method: "POST", body: fd });
  },
  deletePortfolioImage: (imageId) =>
    request(`/admin/portfolio/images/${imageId}`, { method: "DELETE" }),
  listCustomers: (params = {}) => request(withQuery("/admin/customers", params)),
  createCustomer: (payload) =>
    request("/admin/customers", { method: "POST", body: JSON.stringify(payload) }),
  updateCustomer: (id, payload) =>
    request(`/admin/customers/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  listSettings: () => request("/admin/settings"),
  updateSettings: (payload) =>
    request("/admin/settings", { method: "PUT", body: JSON.stringify(payload) })
};
