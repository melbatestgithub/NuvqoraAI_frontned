
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("kady_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Let Axios and the browser handle Content-Type automatically.
  // This is essential for FormData because the browser must
  // generate the multipart boundary for file uploads.

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("kady_token");
      localStorage.removeItem("kady_user");

      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  },
);

export default api;
