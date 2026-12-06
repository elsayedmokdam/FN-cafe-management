"use client";

import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getRealtimeSocket(): Socket {
  if (!socket) {
    const url =
      process.env.NEXT_PUBLIC_SOCKET_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:4000";
    socket = io(url, {
      transports: ["websocket", "polling"],
      autoConnect: true,
      reconnection: true,
    });
  }
  return socket;
}
