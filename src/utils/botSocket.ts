import { io, Socket } from "socket.io-client";

class BotSocket {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<Function>> = new Map();

  connect(url: string, token?: string) {
    if (this.socket?.connected) {
      console.log("✅ Bot socket already connected");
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

    this.socket.onAny((event, ...args) => {
      console.log(`🔍 [botSocket] Event: ${event}`, args);
    });

    this.socket.on("connect_error", (error) => {
      console.error("❌ Bot socket connection error:", error.message, error);
      this.emit("error", error);
    });

    this.socket.on("connect", () => {
      console.log("🔌 Bot socket connected");
      this.emit("connected", true);
    });

    this.socket.on("disconnect", (reason) => {
      console.log("❌ Bot socket disconnected:", reason);
    });

    this.socket.on("disconnect", (reason) => {
      console.warn("🔌 Bot socket disconnected. Reason:", reason);
      this.emit("connected", false);
    });

    this.socket.on("reconnect", (attempt) => {
      console.log("🔄 Bot socket reconnected after", attempt, "attempts");
      this.emit("connected", true);
    });

    this.socket.on("active_bot", (data: any) => {
      console.log("📬 Bot [active_bot] received:", data);
      this.emit("active_bot", data);
    });

    this.socket.on("activeBot", (data: any) => {
      console.log("📬 Bot [activeBot] received:", data);
      this.emit("active_bot", data);
    });

    this.socket.on("bot_stats", (data: any) => {
      console.log("📬 Bot [bot_stats] received:", data);
      this.emit("active_bot", data);
    });

    this.socket.on("notification", (data: any) => {
      console.log("📬 Bot [notification] received:", data);
      this.emit("notification", data);
    });

    this.socket.on("connect_error", (error: any) => {
      console.error("⚠️ Bot connection error:", error.message);
    });

    this.socket.on("error", (error: any) => {
      console.error("❌ Bot error:", error);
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
      console.log("🔌 Disconnecting bot socket");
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

export const botSocket = new BotSocket();