import axios from "axios";

export const TOKEN_KEY = "portfolio_token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 10000,
});

// Attach the admin token (if any) to every request
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {
    /* storage unavailable: continue without a token */
  }
  return config;
});

const data = (res) => res.data;

// Public
export const getProjects = () => api.get("/projects").then(data);
export const getProject = (id) => api.get(`/projects/${id}`).then(data);
export const sendMessage = (body) => api.post("/contact", body).then(data);

// Admin
export const login = (email, password) => api.post("/auth/login", { email, password }).then(data);
export const createProject = (body) => api.post("/projects", body).then(data);
export const updateProject = (id, body) => api.put(`/projects/${id}`, body).then(data);
export const deleteProject = (id) => api.delete(`/projects/${id}`).then(data);
export const getMessages = () => api.get("/contact").then(data);
export const deleteMessage = (id) => api.delete(`/contact/${id}`).then(data);

export const isUnauthorized = (err) => err.response?.status === 401;

export const errorText = (err) =>
  err.response?.data?.error || "Could not reach the server. Please try again.";
