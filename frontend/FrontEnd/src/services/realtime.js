import { io } from "socket.io-client";
import { getAuthItem } from "../utils/authStorage";

let socket;

export function getChatSocket() {
  const token = getAuthItem("token");
  if (!token) return null;
  if (!socket) {
    const apiUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
    const serverUrl = apiUrl.replace(/\/api\/?$/, "");
    socket = io(serverUrl, { auth: { token }, autoConnect: false, transports: ["websocket", "polling"] });
  }
  if (!socket.connected) socket.connect();
  return socket;
}

export function disconnectChatSocket() {
  socket?.disconnect();
  socket = undefined;
}
