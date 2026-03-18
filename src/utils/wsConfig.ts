import { ExchangeName } from "./pairFormatter";

export interface MarketData {
  price: number;
  priceChange: number;
  priceChangePercent: number;
  high24h: number;
  low24h: number;
  volume: number;
  volumeQuote: number;
}

export interface WSConfig {
  url: (pair: string) => string | Promise<string>;
  subscribe?: (ws: WebSocket, pair: string) => void;
  onMessage: (data: any) => MarketData;
}

export const WS_CONFIG: Partial<Record<ExchangeName, WSConfig>> = {
  binance: {
    url: (p) => `wss://stream.binance.com:9443/ws/${p}@ticker`,
    onMessage: (d) => ({
      price: +d.c,
      priceChange: +d.p,
      priceChangePercent: +d.P,
      high24h: +d.h,
      low24h: +d.l,
      volume: +d.v,
      volumeQuote: +d.q,
    }),
  },

  bybit: {
    url: () => "wss://stream.bybit.com/v5/public/spot",
    subscribe: (ws, pair) => {
      const symbol = pair.replace("/", "");
      ws.send(
        JSON.stringify({
          op: "subscribe",
          args: [`tickers.${symbol}`],
        })
      );
    },
    onMessage: (d) => {
      if (d?.success === true && d?.op === "subscribe") {
        throw new Error("Subscription confirmation");
      }

      if (
        d?.topic?.startsWith("tickers.") &&
        d?.type === "snapshot" &&
        d?.data
      ) {
        const t = d.data;
        const last = Number(t.lastPrice);
        const prevClose = Number(t.prevPrice24h);

        return {
          price: last,
          priceChange: last - prevClose,
          priceChangePercent: prevClose
            ? ((last - prevClose) / prevClose) * 100
            : 0,
          high24h: Number(t.highPrice24h),
          low24h: Number(t.lowPrice24h),
          volume: Number(t.volume24h),
          volumeQuote: Number(t.turnover24h),
        };
      }

      throw new Error("Non ticker frame");
    },
  },

  coinbase: {
    url: () => `wss://ws-feed.exchange.coinbase.com`,
    subscribe: (ws, pair) =>
      ws.send(
        JSON.stringify({
          type: "subscribe",
          channels: [{ name: "ticker", product_ids: [pair] }],
        })
      ),
    onMessage: (d) => ({
      price: +d.price,
      priceChange: +d.price - +d.open_24h,
      priceChangePercent: ((+d.price - +d.open_24h) / +d.open_24h) * 100,
      high24h: +d.high_24h,
      low24h: +d.low_24h,
      volume: +d.volume_24h,
      volumeQuote: +d.volume_24h * +d.price,
    }),
  },

  kraken: {
    url: () => `wss://ws.kraken.com`,
    subscribe: (ws, pair) =>
      ws.send(
        JSON.stringify({
          event: "subscribe",
          pair: [pair],
          subscription: { name: "ticker" },
        })
      ),
    onMessage: (d) => {
      if (!Array.isArray(d) || !d[1]?.c) {
        throw new Error("Non ticker frame");
      }
      const t = d[1];
      return {
        price: +t.c[0],
        priceChange: +t.c[0] - +t.o[0],
        priceChangePercent: ((+t.c[0] - +t.o[0]) / +t.o[0]) * 100,
        high24h: +t.h[1],
        low24h: +t.l[1],
        volume: +t.v[1],
        volumeQuote: +t.v[1] * +t.c[0],
      };
    },
  },

  upbit: {
    url: () => `wss://api.upbit.com/websocket/v1`,
    subscribe: (ws, pair) => {
      ws.send(
        JSON.stringify([
          { ticket: "UNIQUE_TICKET" },
          { type: "ticker", codes: [pair] },
        ])
      );
    },
    onMessage: (d) => {
      if (!d.type || d.type !== "ticker") {
        throw new Error("Not a ticker message");
      }

      return {
        price: +d.trade_price,
        priceChange: +d.change_price,
        priceChangePercent: +d.change_rate * 100,
        high24h: +d.high_price,
        low24h: +d.low_price,
        volume: +d.acc_trade_volume_24h,
        volumeQuote: +d.acc_trade_price_24h,
      };
    },
  },

  bitmart: {
    url: () => `wss://ws-manager-compress.bitmart.com/api?protocol=1.1`,
    subscribe: (ws, pair) =>
      ws.send(
        JSON.stringify({ op: "subscribe", args: [`spot/ticker:${pair}`] })
      ),
    onMessage: (d) => {
      const t = d?.data?.[0];
      if (!t) throw new Error("Non ticker");
      const open = +t.open_24h;
      const last = +t.last_price;
      return {
        price: last,
        priceChange: last - open,
        priceChangePercent: ((last - open) / open) * 100,
        high24h: +t.high_24h,
        low24h: +t.low_24h,
        volume: +t.base_volume_24h,
        volumeQuote: +t.quote_volume_24h,
      };
    },
  },

  bithumb: {
    url: () => "wss://pubwss.bithumb.com/pub/ws",
    subscribe: (ws, pair) => {
      ws.send(
        JSON.stringify({
          type: "ticker",
          symbols: [pair],
          tickTypes: ["24H"],
        })
      );
    },
    onMessage: (d) => {
      if (d?.status === "0000") {
        throw new Error("Subscription confirmation");
      }

      if (d?.type !== "ticker" || !d?.content) {
        throw new Error("Non ticker");
      }

      const t = d.content;

      return {
        price: parseFloat(t.closePrice) || 0,
        priceChange: parseFloat(t.chgAmt) || 0,
        priceChangePercent: parseFloat(t.chgRate) || 0,
        high24h: parseFloat(t.highPrice) || 0,
        low24h: parseFloat(t.lowPrice) || 0,
        volume: parseFloat(t.volume) || 0,
        volumeQuote: parseFloat(t.value) || 0,
      };
    },
  },

  gateio: {
    url: () => "wss://api.gateio.ws/ws/v4/",
    subscribe: (ws, pair) =>
      ws.send(
        JSON.stringify({
          time: Date.now(),
          channel: "spot.tickers",
          event: "subscribe",
          payload: [pair.replace("/", "_")],
        })
      ),
    onMessage: (d) => {
      if (d?.event !== "update" || !d?.result) {
        throw new Error("Non ticker");
      }
      const t = d.result;
      return {
        price: +t.last,
        priceChange: +t.change,
        priceChangePercent: +t.change_percentage,
        high24h: +t.high_24h,
        low24h: +t.low_24h,
        volume: +t.base_volume,
        volumeQuote: +t.quote_volume,
      };
    },
  },

  bitget: {
    url: () => "wss://ws.bitget.com/v2/ws/public",
    subscribe: (ws, pair) => {
      const instId = `${pair.replace("/", "")}_SPBL`;
      ws.send(
        JSON.stringify({
          op: "subscribe",
          args: [
            {
              instType: "SPOT",
              channel: "ticker",
              instId,
            },
          ],
        })
      );
    },
    onMessage: (d) => {
      // Bitget V2 uses action: snapshot | update
      if ((d?.action !== "update" && d?.action !== "snapshot") || !Array.isArray(d?.data)) {
        throw new Error("Non ticker");
      }

      const t = d.data[0];
      if (!t) throw new Error("Empty ticker");

      const last = Number(t.lastPr);
      const open = Number(t.open24h);

      return {
        price: last,
        priceChange: last - open,
        priceChangePercent: open ? ((last - open) / open) * 100 : 0,
        high24h: Number(t.high24h),
        low24h: Number(t.low24h),
        volume: Number(t.baseVol),
        volumeQuote: Number(t.quoteVol),
      };
    },
  },

  coinone: {
    url: () => "wss://stream.coinone.co.kr",
    subscribe: (ws, pair) => {
      ws.send(
        JSON.stringify({
          op: "subscribe",
          channel: "TICKER",
          symbol: pair.replace("/", "").toLowerCase(),
        })
      );
    },
    onMessage: (d) => {
      if (d?.channel !== "TICKER" || !d?.data) {
        throw new Error("Not a ticker message");
      }

      const t = d.data;
      return {
        price: Number(t.last),
        priceChange: Number(t.change),
        priceChangePercent: Number(t.change_rate) * 100,
        high24h: Number(t.high),
        low24h: Number(t.low),
        volume: Number(t.qty),
        volumeQuote: Number(t.value),
      };
    },
  },

  // ============ KUCOIN (PUBLIC WEBSOCKET - NO TOKEN REQUIRED) ============
  kucoin: {
    // KuCoin WS requires a bullet token. We fetch it via backend proxy (works in live),
    // and fall back to Vite dev proxy for localhost.
    url: async () => {
      const backendUrl = (import.meta as any)?.env?.VITE_BACKEND_URL || "";
      const base =
        backendUrl && backendUrl.endsWith("/")
          ? backendUrl.slice(0, -1)
          : backendUrl;

      const candidates: Array<{ url: string; method: "POST" | "GET" }> = [
        // Same-origin Cloudflare Pages Function (preferred for production)
        { url: "/api/kucoin/bullet-public", method: "POST" },
        // Production backend should expose this route (server-side call to KuCoin)
        ...(base
          ? ([{ url: `${base}/kucoin/bullet-public`, method: "POST" }] as const)
          : []),
        // Local dev proxy (vite.config.ts)
        { url: "/api/kucoin/api/v1/bullet-public", method: "POST" },
      ];

      let lastErr: unknown = null;

      for (const c of candidates) {
        try {
          const res = await fetch(c.url, {
            method: c.method,
            headers: { Accept: "application/json" },
          });
          if (!res.ok) {
            lastErr = new Error(`KuCoin bullet-public failed: ${res.status}`);
            continue;
          }

          const json = await res.json();
          const payload = json?.contents ? JSON.parse(json.contents) : json;

          if (payload?.code !== "200000" || !payload?.data) {
            lastErr = new Error("KuCoin bullet-public bad response");
            continue;
          }

          const token = payload.data.token;
          const servers = payload.data.instanceServers;
          const endpoint = servers?.[0]?.endpoint;

          if (!token || !endpoint) {
            lastErr = new Error("KuCoin bullet-public missing token/endpoint");
            continue;
          }

          return `${endpoint}?token=${encodeURIComponent(token)}`;
        } catch (e) {
          lastErr = e;
        }
      }

      throw lastErr ?? new Error("KuCoin bullet-public failed");
    },

    subscribe: (ws: WebSocket, pair: string) => {
      setTimeout(() => {
        if (ws.readyState === WebSocket.OPEN) {
          // KuCoin uses dash format: BTC-USDT instead of BTC/USDT
          const kucoinPair = pair.replace("/", "-");
          // Subscribe to both ticker (fast price) and snapshot (24h stats).
          // Some symbols only provide full 24h stats on snapshot.
          const topics = [
            `/market/ticker:${kucoinPair}`,
            `/market/snapshot:${kucoinPair}`,
          ];
          topics.forEach((topic) => {
            const message = JSON.stringify({
              id: `${Date.now()}-${topic}`,
              type: "subscribe",
              topic,
              privateChannel: false,
              response: true,
            });
            console.log("📤 KuCoin subscribing to:", topic);
            ws.send(message);
          });
        }
      }, 100);
    },

    onMessage: (data: any) => {
      // Handle welcome message
      if (data.type === "welcome") {
        console.log("✅ KuCoin WebSocket connected");
        throw new Error("Welcome message");
      }

      // Handle subscription acknowledgment
      if (data.type === "ack") {
        console.log("✅ KuCoin subscription acknowledged");
        throw new Error("Subscription ack");
      }

      // Handle pong
      if (data.type === "pong") {
        throw new Error("Pong message");
      }

      // Handle error message
      if (data.type === "error") {
        console.error("❌ KuCoin WebSocket error:", data);
        throw new Error(`KuCoin error: ${data.data}`);
      }

      // Handle market data - KuCoin sends type: "message"
      if (
        data.type === "message" &&
        (data.topic?.startsWith("/market/ticker:") ||
          data.topic?.startsWith("/market/snapshot:")) &&
        data.data
      ) {
        // KuCoin sometimes nests the useful payload under `data.data`
        const d = data.data?.data ?? data.data;

        // Ticker often contains only best bid/ask + price.
        // Snapshot typically contains full 24h stats.
        const priceRaw = d.price ?? d.last ?? d.lastTradedPrice ?? d.lastPrice;
        const price = Number.parseFloat(String(priceRaw ?? "NaN"));

        const changePriceRaw = d.changePrice ?? d.change;
        const changeRateRaw = d.changeRate ?? d.changeRate24h ?? d.changeRateDay;

        const highRaw = d.high ?? d.highPrice;
        const lowRaw = d.low ?? d.lowPrice;
        const volRaw = d.vol ?? d.volume ?? d.volSize;
        const volValueRaw = d.volValue ?? d.volValue24h ?? d.turnover ?? d.quoteVolume;

        // Convert changeRate (ratio) to percent if it's small
        const rate = changeRateRaw !== undefined ? Number.parseFloat(String(changeRateRaw)) : NaN;
        const ratePercent = (Number.isFinite(rate) && Math.abs(rate) <= 1) ? (rate * 100) : rate;

        const marketData: MarketData = {
          price: Number.isFinite(price) ? price : NaN,
          priceChange: changePriceRaw !== undefined ? Number.parseFloat(String(changePriceRaw)) : NaN,
          priceChangePercent: ratePercent,
          high24h: highRaw !== undefined ? Number.parseFloat(String(highRaw)) : NaN,
          low24h: lowRaw !== undefined ? Number.parseFloat(String(lowRaw)) : NaN,
          volume: volRaw !== undefined ? Number.parseFloat(String(volRaw)) : NaN,
          volumeQuote: volValueRaw !== undefined ? Number.parseFloat(String(volValueRaw)) : NaN,
        };

        return marketData;
      }

      // Unknown message
      throw new Error("Unknown KuCoin message type");
    },
  },

  okx: {
    url: () => "wss://ws.okx.com:8443/ws/v5/public",
    subscribe: (ws, pair) => {
      const instId = pair.replace("/", "-");
      ws.send(
        JSON.stringify({
          op: "subscribe",
          args: [{ channel: "tickers", instId }],
        })
      );
    },
    onMessage: (d) => {
      if (d?.event === "subscribe") {
        throw new Error("Subscription confirmation");
      }

      if (d?.arg?.channel !== "tickers" || !Array.isArray(d?.data)) {
        throw new Error("Non ticker");
      }

      const t = d.data[0];
      if (!t) throw new Error("Empty ticker");

      const last = Number(t.last);
      const open = Number(t.open24h);

      return {
        price: last,
        priceChange: last - open,
        priceChangePercent: open ? ((last - open) / open) * 100 : 0,
        high24h: Number(t.high24h),
        low24h: Number(t.low24h),
        volume: Number(t.vol24h),
        volumeQuote: Number(t.volCcy24h),
      };
    },
  },
};
