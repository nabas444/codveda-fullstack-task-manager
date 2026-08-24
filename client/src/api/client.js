// A thin API client shared across the whole app — every component calls
// through here instead of calling fetch ad hoc, so error handling and the
// base URL only live in one place.
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    ...options,
  });

  // 204 No Content has no body to parse
  if (res.status === 204) {
    return null;
  }

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      body?.error?.message || "Something went wrong. Please try again.";
    throw new Error(message);
  }

  return body;
}

export const api = {
  register: (payload) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((result) => result.data),
  login: (payload) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((result) => result.data),
  getCurrentUser: () => request("/auth/me").then((result) => result.data),
  logout: () => request("/auth/logout", { method: "POST" }),
  getTasks: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(
        ([, value]) => value !== "" && value != null,
      ),
    ).toString();
    return request(`/tasks${query ? `?${query}` : ""}`);
  },
  getProjects: () => request("/projects").then((result) => result.data),
  createProject: (payload) =>
    request("/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((result) => result.data),
  createCategory: (projectId, payload) =>
    request(`/projects/${projectId}/categories`, {
      method: "POST",
      body: JSON.stringify(payload),
    }).then((result) => result.data),
  updateProject: (id, payload) =>
    request(`/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }).then((result) => result.data),
  deleteProject: (id) => request(`/projects/${id}`, { method: "DELETE" }),
  updateCategory: (id, payload) =>
    request(`/lists/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }).then((result) => result.data),
  deleteCategory: (id) => request(`/lists/${id}`, { method: "DELETE" }),
  getTask: (id) => request(`/tasks/${id}`).then((result) => result.data),
  createTask: (payload) =>
    request("/tasks", { method: "POST", body: JSON.stringify(payload) }).then(
      (result) => result.data,
    ),
  updateTask: (id, payload) =>
    request(`/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }).then((result) => result.data),
  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),
};
