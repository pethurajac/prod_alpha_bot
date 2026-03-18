import { io, Socket } from "socket.io-client";

class NotificationSocket {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<Function>> = new Map();

  connect(url: string, token?: string) {
    if (this.socket?.connected) {
      console.log("✅ Notification socket already connected");
      return;
    }

    this.socket = io(url, {
      auth: {
        token: token || localStorage.getItem("token"),
      },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on("connect", () => {
      console.log("🔌 Notification socket connected");
    });

    this.socket.on("disconnect", (reason) => {
      console.log("❌ Notification socket disconnected:", reason);
    });

    this.socket.on("notification", (data: any) => {
      console.log("📬 Notification received:", data);
      this.emit("notification", data);
    });

    this.socket.on("notificationCount", (data: any) => {
      console.log("🔢 Notification count update:", data);
      this.emit("notificationCount", data);
    });

    this.socket.on("connect_error", (error: any) => {
      console.error("⚠️ Socket connection error:", error.message);
    });

    this.socket.on("error", (error: any) => {
      console.error("❌ Socket error:", error);
    });
  }

  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)?.add(callback);
  }

  off(event: string, callback: Function) {
    this.listeners.get(event)?.delete(callback);
  }

  private emit(event: string, data: any) {
    this.listeners.get(event)?.forEach((callback) => callback(data));
  }

  disconnect() {
    if (this.socket) {
      console.log("🔌 Disconnecting notification socket");
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
    }
  }

  getSocket() {
    return this.socket;
  }

  isConnected() {
    return this.socket?.connected ?? false;
  }
}

export const notificationSocket = new NotificationSocket();