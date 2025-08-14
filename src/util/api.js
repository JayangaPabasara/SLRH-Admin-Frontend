import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.MODE === "production"
      ? import.meta.env.VITE_API_URL // from .env.production
      : "http://localhost:3000/api", // backend port in dev
});

api.interceptors.request.use((config) => {
  const adminUser = localStorage.getItem("adminUser");
  if (adminUser) {
    const parsedUser = JSON.parse(adminUser);
    if (parsedUser.token) {
      config.headers.Authorization = `Bearer ${parsedUser.token}`;
    }
  }
  return config;
});

export default api;