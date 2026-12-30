export const ServerUrl =
  import.meta.env.VITE_SERVER_URL ||
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "http://localhost:8000"
    : "https://shifraaibackend.onrender.com");

export const CLIENT_URL = import.meta.env.VITE_CLIENT_URL || window.location.origin;
