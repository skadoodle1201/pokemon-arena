// Configured at build time via Vite env vars (see .env.example).
const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const constants = {
  baseUrl: apiUrl,
  // Falls back to the API URL when the socket server is the same host.
  socketUrl: import.meta.env.VITE_SOCKET_URL || apiUrl,
};
