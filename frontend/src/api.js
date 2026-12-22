const isDev = window.location.port === "5173";
export const API_BASE = isDev ? "http://127.0.0.1:8000" : window.location.origin;
export const WS_URL = `${API_BASE.replace("http", "ws")}/ws`;
