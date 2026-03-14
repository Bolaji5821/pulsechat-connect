import { io, type Socket } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

let socket: Socket | null = null;

export function getSocket(username?: string): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, { 
      autoConnect: false,
      query: username ? { username } : {}
    });
  } else if (username && socket.io.opts.query && (socket.io.opts.query as Record<string, string>).username !== username) {
    // If username changed, disconnect and reconnect with new username
    socket.disconnect();
    socket = io(SOCKET_URL, { 
      autoConnect: false,
      query: { username }
    });
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
