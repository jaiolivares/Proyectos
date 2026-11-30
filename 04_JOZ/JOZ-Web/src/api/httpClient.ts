import axios, { AxiosError } from "axios";
import { ROUTE_PATHS } from "../config/routes";
import { AUTH_STORAGE_KEY } from "../models/auths/user";

const INVALID_TOKEN_MESSAGE = "token de acceso inválido";

const http = axios.create({
  baseURL: "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

http.interceptors.request.use((config) => {
  const authRaw = typeof window !== "undefined" ? window.localStorage.getItem(AUTH_STORAGE_KEY) : null;

  if (authRaw) {
    try {
      const auth = JSON.parse(authRaw) as { token?: string };
      if (auth.token) {
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${auth.token}`;
      }
    } catch {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    }
  }

  return config;
});

function isInvalidTokenError(error: AxiosError<{ Mensaje?: string; message?: string }>) {
  const status = error.response?.status;
  const data = error.response?.data;
  const mensaje = `${data?.Mensaje ?? ""} ${data?.message ?? ""}`.toLowerCase();
  return status === 401 || mensaje.includes(INVALID_TOKEN_MESSAGE);
}

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ Mensaje?: string; message?: string }>) => {
    if (typeof window !== "undefined" && isInvalidTokenError(error)) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      if (window.location.pathname !== ROUTE_PATHS.login) {
        window.location.replace(ROUTE_PATHS.login);
      }
    }
    return Promise.reject(error);
  }
);

export default http;
