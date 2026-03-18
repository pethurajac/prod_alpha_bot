import { io } from "socket.io-client";

export const socket = io("https://mundiarch-live-mm-backend.tokenloopz.com", {
  transports: ["websocket", "polling"],
  autoConnect: false,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5,

  extraHeaders: {
    "Access-Control-Allow-Credentials": "true",
  },
});

export default socket;
