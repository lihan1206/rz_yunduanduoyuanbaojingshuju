import axios from "axios";
import { ElMessage } from "element-plus";
import { clearCurrentUser } from "../composables/auth";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8207/api",
  timeout: 10000
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      clearCurrentUser();
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    const msg = error?.response?.data?.message || "请求失败，请稍后重试";
    ElMessage.error(msg);
    return Promise.reject(error);
  }
);

export default api;
