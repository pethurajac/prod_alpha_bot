import { ChevronDown, Wallet } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import Profile from "../../Public/Images/Profile.png";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  exchangeList,
  selectExchanges,
  WalletPrice,
} from "../store/slices/botSlice";
import { normalizeExchange } from "../utils/exchangeNormalize";
import { ExchangeName, formatWsPair } from "../utils/pairFormatter";
import { MarketData, WS_CONFIG } from "../utils/wsConfig";
import { TradingViewChart } from "./TradingViewChart";

/* ================= SAFE FORMATTERS ================= */

const safeNumber = (v?: number) =>
  typeof v === "number" && Number.isFinite(v) ? v : null;

const formatNumber = (v?: number, d = 6) => {
  const n = safeNumber(v);
  if (n === null) return "—";

  // Auto-adjust precision for very small numbers
  let precision = d;
  if (n > 0 && n < 0.01) precision = 8;
  if (n > 0 && n < 0.0001) precision = 10;

  // cut decimals WITHOUT rounding
  const factor = Math.pow(10, precision);
  const truncated = Math.trunc(n * factor) / factor;

  // remove trailing zeros
  return truncated.toString().replace(/\.?0+$/, "");
};

const formatPercent = (v?: number) =>
  safeNumber(v) === null
    ? "—"
    : `${safeNumber(v)! >= 0 ? "+" : ""}${safeNumber(v)!.toFixed(2)}%`;

const formatVolume = (v?: number) => {
  const n = safeNumber(v);
  if (n === null) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(2)}K`;
  return n.toFixed(2);
};

/* ================= PAIR WITH EXCHANGE INFO ================= */
interface PairInfo {
  pair: string;
  exchange: ExchangeName;
  displayText: string;
}

/* ================= DASHBOARD ================= */

const Dashboard: React.FC = () => {
  const { user } = useAppSelector((s) => s.auth);
  const exchanges = useAppSelector(selectExchanges);

  const dispatch = useAppDispatch();

  const [balances, setBalances] = useState<
    Record<string, Record<string, number>>
  >({});
  const [loading, setLoading] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);

  // Store pairs with their exchange info
  const [availablePairs, setAvailablePairs] = useState<PairInfo[]>([]);
  const [selectedPairInfo, setSelectedPairInfo] = useState<PairInfo | null>(
    null,
  );
  const [showPairDropdown, setShowPairDropdown] = useState(false);

  const [marketData, setMarketData] = useState<MarketData>({
    price: NaN,
    priceChange: NaN,
    priceChangePercent: NaN,
    high24h: NaN,
    low24h: NaN,
    volume: NaN,
    volumeQuote: NaN,
  });

  const wsRef = useRef<WebSocket | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);

  useEffect(() => {
    dispatch(exchangeList({ page: 1, limit: 50 }));
  }, [dispatch]);

  // BUILD PAIR LIST WITH EXCHANGE MAPPING
  useEffect(() => {
    if (!exchanges || exchanges.length === 0) return;

    const pairInfoList: PairInfo[] = [];

    exchanges.forEach((ex: any) => {
      if (!ex.pair) return;

      const pairs = ex.pair
        .split(",")
        .map((p: string) => p.trim().toUpperCase())
        .filter(Boolean);

      pairs.forEach((pair: any) => {
        pairInfoList.push({
          pair,
          exchange: ex.exchange.toLowerCase(),
          displayText: `${pair} (${ex.exchange.toUpperCase()})`,
        });
      });
    });

    setAvailablePairs(pairInfoList);

    // Set default pair
    if (pairInfoList.length > 0 && !selectedPairInfo) {
      setSelectedPairInfo(pairInfoList[0]);
    }
  }, [exchanges, selectedPairInfo]);

  /* ================= CLOSE DROPDOWN ON OUTSIDE CLICK ================= */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowPairDropdown(false);
      }
    };

    if (showPairDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showPairDropdown]);

  /* ================= WEBSOCKET WITH IMPROVED ERROR HANDLING ================= */
  useEffect(() => {
    if (!selectedPairInfo) return;

    const { pair, exchange } = selectedPairInfo;
    const normalized = normalizeExchange(exchange);

    // Explicitly cast for indexing, though safe if WS_CONFIG types are correct
    const config = normalized ? WS_CONFIG[normalized] : undefined;

    if (!config || !normalized) {
      console.error("❌ No WebSocket config for exchange:", exchange);
      toast.error(`WebSocket not configured for ${exchange}❌`);
      return;
    }

    const wsPair =
      normalized === "bithumb"
        ? formatWsPair(normalized, pair).toUpperCase()
        : formatWsPair(normalized, pair);

    let closed = false;
    const MAX_RECONNECT_ATTEMPTS = 5;

    const connect = async () => {
      try {
        // IMPORTANT: Cleanup any existing connection/manager FIRST
        if (wsRef.current) {
          console.log("Cleaning up previous WS connection...");
          wsRef.current.close();
          wsRef.current = null;
        }

        setWsConnected(false);
        if (closed) return;

        console.log(`📡 Connecting to ${normalized} for ${pair}...`);

        // =========================================================================
        // 1. KUCOIN SPECIAL HANDLING
        // =========================================================================
        if (normalized === "kucoin") {
          const { KuCoinWSManager } = await import("../utils/KuCoinWSManager");

          const manager = new KuCoinWSManager((data) => {
            if (closed) return;

            // Handle welcome/ack/pong
            if (data.type === "welcome") {
              console.log("✅ KuCoin welcome received");
              setWsConnected(true);
              return;
            }
            if (data.type === "pong" || data.type === "ack") return;
            if (data.type === "error") {
              console.error("❌ KuCoin WS received error:", data);
              return;
            }

            // Handle market data
            if (data.type === "message" && data.topic && data.data) {
              try {
                const md = config.onMessage(data);
                if (md) {
                  setMarketData((prev) => ({
                    ...prev,
                    price: Number.isFinite(md.price) ? md.price : prev.price,
                    priceChange: Number.isFinite(md.priceChange)
                      ? md.priceChange
                      : prev.priceChange,
                    priceChangePercent: Number.isFinite(md.priceChangePercent)
                      ? md.priceChangePercent
                      : prev.priceChangePercent,
                    high24h: Number.isFinite(md.high24h)
                      ? md.high24h
                      : prev.high24h,
                    low24h: Number.isFinite(md.low24h)
                      ? md.low24h
                      : prev.low24h,
                    volume: Number.isFinite(md.volume)
                      ? md.volume
                      : prev.volume,
                    volumeQuote: Number.isFinite(md.volumeQuote)
                      ? md.volumeQuote
                      : prev.volumeQuote,
                  }));
                }
              } catch (e) {
                /* ignore ack/pong errors from onMessage */
              }
            }
          });

          await manager.connect();
          if (closed) {
            manager.disconnect();
            return;
          }

          const kucoinPair = pair.replace("/", "-");
          console.log(`📤 KuCoin: Subscribing to ${kucoinPair}`);
          manager.subscribe(`/market/ticker:${kucoinPair}`);
          manager.subscribe(`/market/snapshot:${kucoinPair}`);

          // Cleanup wrapper for manager
          wsRef.current = {
            close: () => {
              console.log("🔌 Disconnecting KuCoin Manager");
              manager.disconnect();
            },
          } as any;

          return;
        }

        // =========================================================================
        // 2. STANDARD CONNECTION (Binance, Bithumb, Bybit, etc.)
        // =========================================================================

        // Resolve WebSocket URL
        const wsUrlPromise = config.url(wsPair);
        const wsUrl = await Promise.race([
          wsUrlPromise,
          new Promise<string>((_, reject) =>
            setTimeout(() => reject(new Error("Connection timeout")), 10000),
          ),
        ]);

        if (closed) return;

        if (normalized === "bithumb") {
          const fetchBithumbStats = async () => {
            const url = `https://api.bithumb.com/public/ticker/${wsPair}`;
            const candidates = [
              { url: `/api/bithumb/ticker?pair=${wsPair}`, method: "GET" },
              {
                url: `https://corsproxy.io/?${encodeURIComponent(url)}`,
                method: "GET",
              },
              {
                url: `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
                method: "GET",
              },
            ];

            for (const c of candidates) {
              try {
                const res = await fetch(c.url, { method: c.method });
                if (res.ok) {
                  const json = await res.json();
                  if (json.status === "0000" && json.data) {
                    const d = json.data;
                    setMarketData((prev) => ({
                      ...prev,
                      price: parseFloat(d.closing_price) || prev.price,
                      priceChange:
                        parseFloat(d.fluctate_24H) || prev.priceChange,
                      priceChangePercent:
                        parseFloat(d.fluctate_rate_24H) ||
                        prev.priceChangePercent,
                      high24h: parseFloat(d.max_price) || prev.high24h,
                      low24h: parseFloat(d.min_price) || prev.low24h,
                      volume: parseFloat(d.units_traded_24H) || prev.volume,
                      volumeQuote:
                        parseFloat(d.acc_trade_value_24H) || prev.volumeQuote,
                    }));
                    return;
                  }
                }
              } catch (e) {
                console.warn(`Bithumb fetch failed via ${c.url}`, e);
              }
            }
          };
          fetchBithumbStats();
        }

        // Create WebSocket
        const ws = new WebSocket(wsUrl as string);
        wsRef.current = ws;

        ws.onopen = () => {
          setWsConnected(true);
          reconnectAttemptsRef.current = 0;

          try {
            if (normalized === "bitget") {
              config.subscribe?.(ws, pair);
            } else if (normalized === "okx") {
              config.subscribe?.(ws, pair.replace("/", "-"));
            } else {
              config.subscribe?.(ws, wsPair);
            }
          } catch (err) {
            console.error("❌ subscribe() failed:", err);
            toast.error("Failed to subscribe");
          }
        };

        ws.onmessage = async (e) => {
          try {
            const raw =
              typeof e.data === "string"
                ? e.data
                : await (e.data as Blob).text();
            if (closed) return;
            const data = JSON.parse(raw);

            try {
              const md = config.onMessage(data);
              const hasAnyFinite =
                md &&
                (Number.isFinite(md.price) ||
                  Number.isFinite(md.priceChange) ||
                  Number.isFinite(md.priceChangePercent) ||
                  Number.isFinite(md.high24h) ||
                  Number.isFinite(md.low24h) ||
                  Number.isFinite(md.volume) ||
                  Number.isFinite(md.volumeQuote));

              if (hasAnyFinite) {
                setMarketData((prev) => {
                  const pickFinite = (next: number, fallback: number) =>
                    Number.isFinite(next) ? next : fallback;

                  return {
                    ...prev,
                    price: pickFinite(md.price, prev.price),
                    priceChange: pickFinite(md.priceChange, prev.priceChange),
                    priceChangePercent: pickFinite(
                      md.priceChangePercent,
                      prev.priceChangePercent,
                    ),
                    high24h: pickFinite(md.high24h, prev.high24h),
                    low24h: pickFinite(md.low24h, prev.low24h),
                    volume: pickFinite(md.volume, prev.volume),
                    volumeQuote: pickFinite(md.volumeQuote, prev.volumeQuote),
                  };
                });
              }
            } catch (e) {
              /* ignore non-ticker messages */
            }
          } catch (err) {
            console.error("❌ WS parse error:", err);
          }
        };

        ws.onclose = (e) => {
          setWsConnected(false);
          if (!closed && e.code !== 1000) {
            reconnectAttemptsRef.current += 1;
            if (reconnectAttemptsRef.current <= MAX_RECONNECT_ATTEMPTS) {
              const delay = Math.min(
                1000 * Math.pow(2, reconnectAttemptsRef.current),
                30000,
              );
              reconnectTimeoutRef.current = setTimeout(connect, delay);
            } else {
              toast.error(`Failed to reconnect to ${exchange}`);
            }
          }
        };

        ws.onerror = (e) => {
          console.error("WS Error:", e);
          setWsConnected(false);
        };
      } catch (err: any) {
        console.error("Connect failed:", err);
        toast.error(`Connection failed: ${err.message || "Unknown error"}`);
        setWsConnected(false);
      }
    };

    connect();

    return () => {
      closed = true;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setWsConnected(false);
    };
  }, [selectedPairInfo]);

  const fetchPriceDetails = useCallback(async () => {
    setLoading(true);
    try {
      const res = await dispatch(WalletPrice()).unwrap();
      setBalances(res?.balances || {});
    } catch (e: any) {
      // toast.error(e?.message || "Failed to fetch balances");
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchPriceDetails();
  }, [fetchPriceDetails]);

  /* ================= HEADER PAIR ================= */

  const baseSymbol = selectedPairInfo?.pair.split("/")[0];

  /* ================= UI ================= */

  return (
    <div
      className="relative min-h-screen text-white p-2 sm:p-4 space-y-4 pb-10"
      translate="no"
    >
      {/* 🌌 Ambient Background Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#B2A4FF]/10 blur-[120px] rounded-full pointer-events-none -z-10 animate-pulse" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#BAB3E7]/5 blur-[150px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-0 -right-20 w-80 h-80 bg-[#B2A4FF]/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      {/* 🚀 Header Section */}
      <div className="flex flex-col gap-1 relative px-2 mb-2">
        <h1 className="text-white text-4xl font-black tracking-tighter">
          CONTROL{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#BAB3E7] to-[#BAB3E7]">
            CENTER
          </span>
        </h1>
        <div className="flex items-center gap-3">
          <div className="h-[1px] w-12 bg-gradient-to-r from-[#B2A4FF] to-transparent" />
          <p className="text-[#555] text-[10px] font-bold uppercase tracking-[0.3em]">
            Institutional Grade Portfolio Management
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-6 relative">
        {/* TOP SECTION: Chart & Execution */}
        <div className="w-full">
          <div className="group relative bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-2xl transition-all hover:border-white/10">
            {/* Top Glow Edge */}
            <div className="absolute top-0 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-[#B2A4FF]/30 to-transparent z-10" />

            {/* HIGH FIDELITY TICKER HEADER */}
            <div className="bg-[#1a1b21]/80 backdrop-blur-md border-b border-white/5 px-6 py-4 flex flex-wrap items-center justify-between gap-6 relative z-30">
              <div className="flex items-center gap-6">
                {/* Pair Selector */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setShowPairDropdown(!showPairDropdown)}
                    className="flex flex-col items-start gap-0.5 p-2 px-3 rounded-[14px] bg-white/5 border border-white/10 hover:bg-white/10 transition-all group/pair"
                  >
                    <span className="text-[9px] text-[#B2A4FF] font-bold uppercase tracking-widest pl-1">
                      Target Market
                    </span>
                    <div className="flex items-center gap-2">
                      <h2 className="text-white font-black text-lg tracking-tight leading-none">
                        {selectedPairInfo?.pair || "SELECT PAIR"}
                      </h2>
                      <div className="flex items-center gap-1.5">
                        <div
                          className={`w-2 h-2 rounded-full shadow-[0_0_8px_currentColor] ${wsConnected ? "text-green-500 bg-green-500" : "text-red-500 bg-red-500"}`}
                        />
                        <ChevronDown
                          size={14}
                          className={`text-[#555] transition-transform duration-300 ${showPairDropdown ? "rotate-180" : ""}`}
                        />
                      </div>
                    </div>
                  </button>

                  {showPairDropdown && (
                    <div className="absolute top-full left-0 mt-2 bg-[#1a1b21] border border-white/10 rounded-[20px] shadow-2xl z-[100] min-w-[280px] max-h-[400px] overflow-y-auto p-1.5 backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-200 custom-scrollbar">
                      {availablePairs.map((pairInfo, idx) => (
                        <button
                          key={`${pairInfo.exchange}-${pairInfo.pair}-${idx}`}
                          onClick={() => {
                            setSelectedPairInfo(pairInfo);
                            setShowPairDropdown(false);
                            reconnectAttemptsRef.current = 0;
                            setMarketData({
                              price: NaN,
                              priceChange: NaN,
                              priceChangePercent: NaN,
                              high24h: NaN,
                              low24h: NaN,
                              volume: NaN,
                              volumeQuote: NaN,
                            });
                          }}
                          className={`w-full text-left px-4 py-3 rounded-lg transition-all mb-1 ${
                            selectedPairInfo?.pair === pairInfo.pair &&
                            selectedPairInfo?.exchange === pairInfo.exchange
                              ? "bg-[#B2A4FF] text-black font-extrabold"
                              : "text-white/60 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="text-[13px]">{pairInfo.pair}</span>
                            <span
                              className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                                selectedPairInfo?.pair === pairInfo.pair
                                  ? "border-black/20"
                                  : "border-white/10 text-[#555]"
                              }`}
                            >
                              {pairInfo.exchange}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="h-10 w-[1px] bg-white/5 hidden md:block" />

                {/* Main Price */}
                <div className="flex flex-col">
                  <span className="text-[9px] text-[#555] font-bold uppercase tracking-widest mb-0.5">
                    Live Price
                  </span>
                  <p className="text-white text-2xl font-black tabular-nums tracking-tighter leading-none">
                    {formatNumber(marketData.price)}
                  </p>
                </div>
              </div>

              {/* STATS STRIP */}
              <div className="flex flex-wrap gap-6">
                {[
                  {
                    label: "24h %",
                    value: formatPercent(marketData.priceChangePercent),
                    color:
                      safeNumber(marketData.priceChangePercent)! >= 0
                        ? "text-green-500"
                        : "text-red-500",
                  },
                  {
                    label: "High",
                    value: formatNumber(marketData.high24h),
                    color: "text-white",
                  },
                  {
                    label: "Low",
                    value: formatNumber(marketData.low24h),
                    color: "text-white",
                  },
                  {
                    label: `Vol (${baseSymbol})`,
                    value: formatVolume(marketData.volume),
                    color: "text-white/80",
                  },
                  {
                    label: `Quote Vol`,
                    value: formatVolume(marketData.volumeQuote),
                    color: "text-[#B2A4FF]",
                  },
                ].map((stat, i) => (
                  <div key={i} className="flex flex-col min-w-fit">
                    <span className="text-[9px] text-[#555] font-bold uppercase tracking-widest mb-0.5">
                      {stat.label}
                    </span>
                    <span
                      className={`text-[14px] font-black tabular-nums transition-colors duration-500 ${stat.color}`}
                    >
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* CHART CONTAINER */}
            <div className="p-1.5 bg-black/20 relative z-10">
              {selectedPairInfo ? (
                <TradingViewChart
                  symbol={selectedPairInfo.pair}
                  exchange={selectedPairInfo.exchange as ExchangeName}
                  height={500}
                  className="rounded-b-[20px] overflow-hidden"
                />
              ) : (
                <div className="h-[500px] flex items-center justify-center text-[#555] font-bold uppercase tracking-widest animate-pulse">
                  Initializing Chart Data...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION: Profile & Balances Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
          {/* Profile Card */}
          <div className="group relative bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-2xl p-5 sm:p-6 transition-all hover:border-white/10">
            {/* Decorative Glow */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#B2A4FF]/10 blur-[60px] rounded-full pointer-events-none group-hover:bg-[#B2A4FF]/20 transition-all" />

          <div className="w-full flex flex-col items-center justify-center gap-8 text-center">

  {/* Profile Section */}
  <div className="relative">
    <div className="absolute inset-0 bg-gradient-to-br from-[#B2A4FF] to-[#BAB3E7] blur-2xl opacity-20 animate-pulse" />

    <div className="relative w-32 h-32 rounded-[40px] border-2 border-white/10 p-1.5 bg-[#1a1b21] transition-transform duration-500 hover:scale-105">
      <img
        src={ Profile}
        className="w-full h-full rounded-[34px] object-cover ring-4 ring-black/40"
        alt="Profile"
      />
      <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full border-[4px] border-[#1a1b21] shadow-[0_0_20px_rgba(34,197,94,0.4)]" />
    </div>
  </div>

  {/* Info Section */}
  <div className="w-full max-w-3xl space-y-6">

    {/* Name + Email */}
    <div className="space-y-2">
      <div className="flex items-center justify-center gap-2 flex-wrap">
        <h2 className="text-white text-3xl font-black tracking-tight">
          {user?.name || "DEMO USER"}
        </h2>
        <div className="px-2 py-0.5 rounded-md bg-[#B2A4FF]/20 border border-[#B2A4FF]/30 text-[#B2A4FF] text-[8px] font-black uppercase tracking-tighter">
          Verified
        </div>
      </div>

      <p className="text-[#B2A4FF] text-xs font-bold uppercase tracking-[0.2em] opacity-60 italic">
        {user?.email || "demo@trade.ai"}
      </p>
    </div>

    {/* Stats Section */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">

      <div className="bg-white/[0.03] rounded-2xl p-4 border border-white/5">
        <span className="text-[9px] text-[#555] uppercase font-bold tracking-widest block mb-1">
          Rank Status
        </span>
        <span className="text-white text-sm font-black italic tracking-tight">
          PRO TRADER
        </span>
      </div>

      <div className="bg-white/[0.03] rounded-2xl p-4 border border-white/5">
        <span className="text-[9px] text-[#555] uppercase font-bold tracking-widest block mb-2">
          XP Progression
        </span>

        <div className="flex items-center gap-3">
          <span className="text-white text-sm font-black">
            LVL 42
          </span>

          <div className="flex-1 h-1.5 rounded-full bg-black/40 border border-white/5 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#B2A4FF] to-[#BAB3E7] w-[75%] rounded-full" />
          </div>
        </div>
      </div>

    </div>

    {/* Tags */}
    <div className="flex flex-wrap items-center justify-center gap-3">
      {["Arbitrage", "High-Freq", "Manual"].map((tag) => (
        <span
          key={tag}
          className="text-[9px] font-bold text-white/40 bg-white/5 px-3 py-1 rounded-full border border-white/5 hover:border-[#B2A4FF]/30 hover:text-white transition-colors"
        >
          {tag}
        </span>
      ))}
    </div>

  </div>
</div>
          </div>

          {/* Balance Card */}
          <div className="group relative bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-2xl flex flex-col h-[420px] transition-all hover:border-white/10">
            <div className="p-5 pb-3 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[14px] bg-[#B2A4FF]/10 flex items-center justify-center text-[#B2A4FF] shadow-inner font-bold border border-[#B2A4FF]/20">
                  <Wallet size={20} />
                </div>
                <div className="flex flex-col">
                  <h3 className="text-white font-bold text-lg tracking-tight">
                    Assets
                  </h3>
                  <span className="text-[#555] text-[9px] font-bold uppercase tracking-widest">
                    Global Portfolio
                  </span>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-5">
              {loading ? (
                <div className="flex flex-col justify-center items-center h-full gap-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#B2A4FF]"></div>
                  <p className="text-[#555] text-[9px] font-bold uppercase animate-pulse">
                    Syncing Vault...
                  </p>
                </div>
              ) : Object.keys(balances).length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-[#555] text-[10px] font-bold bg-white/5 py-3 rounded-xl uppercase">
                    No balances detected
                  </p>
                </div>
              ) : (
                Object.entries(balances).map(([ex, coins]) => {
                  const filteredCoins = Object.entries(coins);
                  if (filteredCoins.length === 0) return null;

                  return (
                    <div key={ex} className="space-y-3">
                      {/* Exchange Header */}
                      <div className="flex items-center justify-between sticky top-0 bg-[#1a1b21]/90 backdrop-blur-md py-1.5 z-10">
                        <p className="text-[#B2A4FF] font-black text-[10px] uppercase tracking-[0.2em]">
                          {ex}
                        </p>
                        <span className="text-[8px] font-bold text-white/50 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                          {filteredCoins.length} ASSETS
                        </span>
                      </div>

                      {/* Coin List */}
                      <div className="space-y-2">
                        {filteredCoins.map(([symbol, value]) => (
                          <div
                            key={symbol}
                            className="flex items-center justify-between p-3 bg-white/[0.03] border border-white/5 rounded-[16px] hover:bg-white/[0.06] transition-all cursor-default group/coin"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-[10px] bg-black/40 flex items-center justify-center border border-white/5 text-[#B2A4FF] font-black text-[10px]">
                                {symbol.charAt(0)}
                              </div>
                              <div className="flex flex-col">
                                <span className="text-white font-bold text-[12px]">
                                  {symbol}
                                </span>
                                <span className="text-[9px] text-[#555] font-bold tracking-widest uppercase">
                                  Live
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-white font-black text-[13px] tabular-nums">
                                {value.toLocaleString(undefined, {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 4,
                                })}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
