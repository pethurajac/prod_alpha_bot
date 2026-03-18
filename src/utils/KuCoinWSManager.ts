import axios from 'axios';

export interface KuCoinBulletServer {
  endpoint: string;
  pingInterval: number;
  pingTimeout: number;
}

export interface KuCoinBulletResponse {
  token: string;
  instanceServers: KuCoinBulletServer[];
}

export class KuCoinWSManager {
  private ws: WebSocket | null = null;
  private token: string | null = null;
  private endpoint: string | null = null;
  private pingInterval: number = 50000;
  private pingTimer: any = null;
  private reconnectTimer: any = null;
  private onMessageCallback: (data: any) => void;
  private topics: string[] = [];

  constructor(onMessage: (data: any) => void) {
    this.onMessageCallback = onMessage;
  }

  private async getWsToken(): Promise<KuCoinBulletResponse> {
    const backendUrl = (import.meta as any)?.env?.VITE_BACKEND_URL || "";
    const base = backendUrl.endsWith("/") ? backendUrl.slice(0, -1) : backendUrl;
    
    const candidates = [
       // 1. Cloudflare Pages Function (Preferred for Production)
       { url: "/api/kucoin/bullet-public", method: "POST" as const },
       // 2. Production Backend Proxy
       ...(base ? [{ url: `${base}/kucoin/bullet-public`, method: "POST" as const }] : []),
       // 3. Local Vite Proxy (Mapped to api.kucoin.com)
       { url: "/api/kucoin/api/v1/bullet-public", method: "POST" as const },
    ];

    let lastError: any = null;

    for (const c of candidates) {
      try {
        console.log(`KuCoinWSManager: Trying token from ${c.url}...`);
        const response = await axios({
          url: c.url,
          method: c.method,
          headers: { 'Accept': 'application/json' },
          timeout: 10000
        });
        
        const data = response.data;
        const payload = data.contents ? JSON.parse(data.contents) : data;
        
        if (payload?.code === "200000" && payload?.data) {
          console.log(`KuCoinWSManager: Got token from ${c.url}`);
          return payload.data;
        }
        console.warn(`KuCoinWSManager: ${c.url} returned unexpected body:`, payload);
      } catch (error: any) {
        lastError = error;
        console.warn(`KuCoinWSManager: Failed to fetch token from ${c.url}:`, error.message);
      }
    }
    
    throw lastError || new Error("All KuCoin bullet-public candidates failed");
  }

  public async connect() {
    try {
      const bullet = await this.getWsToken();
      this.token = bullet.token;
      const server = bullet.instanceServers[0];
      this.endpoint = server.endpoint;
      this.pingInterval = server.pingInterval;

      this.ws = new WebSocket(`${this.endpoint}?token=${this.token}`);

      this.ws.onopen = () => {
        console.log('📡 KuCoinWSManager: WebSocket Open');
        this.startPing();
        this.resubscribe();
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "welcome") console.log("📡 KuCoinWSManager: Welcome received");
          if (data.type === "ack") console.log("📡 KuCoinWSManager: Ack received", data.id);
          this.onMessageCallback(data);
        } catch (e) {
          console.error("📡 KuCoinWSManager: Message parse error", e);
        }
      };

      this.ws.onerror = (error) => {
        console.error('📡 KuCoinWSManager: WebSocket Error:', error);
      };

      this.ws.onclose = (event) => {
        console.warn(`📡 KuCoinWSManager: WebSocket Closed (Code: ${event.code}, Reason: ${event.reason})`);
        this.stopPing();
        this.scheduleReconnect();
      };
    } catch (error) {
      console.error('Failed to connect to KuCoin WS:', error);
      this.scheduleReconnect();
    }
  }

  private startPing() {
    this.stopPing();
    this.pingTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ id: Date.now(), type: "ping" }));
      }
    }, this.pingInterval);
  }

  private stopPing() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, 5000);
  }

  public subscribe(topic: string) {
    if (!this.topics.includes(topic)) {
      this.topics.push(topic);
    }
    this.sendSubscription(topic);
  }

  private sendSubscription(topic: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        id: Date.now(),
        type: "subscribe",
        topic,
        privateChannel: false,
        response: true
      }));
    }
  }

  private resubscribe() {
    this.topics.forEach(topic => this.sendSubscription(topic));
  }

  public disconnect() {
    this.stopPing();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
