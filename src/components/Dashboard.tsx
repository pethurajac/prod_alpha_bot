import { ChevronDown, TrendingUp, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { useAppDispatch } from "../store/hooks";
import { exchangeList } from "../store/slices/botSlice";
import { TradingViewChart } from "./TradingViewChart";
import Spinner from "./ui/spinner";
import { ExchangeName } from "../utils/pairFormatter";

interface DashboardProps {}

/* ================= HELPER TO PARSE PAIRS FROM EXCHANGE DATA ================= */
const parsePairsFromExchanges = (exchanges: any[]): string[] => {
  if (!exchanges || !Array.isArray(exchanges)) return [];

  const allPairs = new Set<string>();

  exchanges.forEach((exchange) => {
    if (exchange.pair) {
      // Handle array format
      if (Array.isArray(exchange.pair)) {
        exchange.pair.forEach((p: string) => {
          if (p && p.trim() && p.includes("/")) {
            allPairs.add(p.trim());
          }
        });
      }
      // Handle comma-separated string
      else if (typeof exchange.pair === "string") {
        exchange.pair.split(",").forEach((p: string) => {
          const trimmed = p.trim();
          if (trimmed && trimmed.includes("/")) {
            allPairs.add(trimmed);
          }
        });
      }
    }
  });

  return Array.from(allPairs).sort();
};

export function Dashboard({}: DashboardProps) {
  const dispatch = useAppDispatch();

  // State for exchange data and pairs
  const [exchangeData, setExchangeData] = useState<any>(null);
  const [selectedPair, setSelectedPair] = useState<string>("");

  // Fetch exchange data on mount
  useEffect(() => {
    const fetchExchangeData = async () => {
      try {
        const result: any = await dispatch(
          exchangeList({ page: 1, limit: 100 }),
        ).unwrap();

        const exchanges = result?.data || [];

        if (exchanges.length > 0) {
          // Set the first exchange data
          setExchangeData(exchanges[0]);

          // Parse all pairs from all exchanges
          const pairs = parsePairsFromExchanges(exchanges);

          // Set first pair as default
          if (pairs.length > 0) {
            setSelectedPair(pairs[0]);
          }
        }
      } catch (error) {
        console.error("Failed to fetch exchange data:", error);
      }
    };

    fetchExchangeData();
  }, [dispatch]);

  const balanceData = [
    {
      name: "Bybit",
      icon: "https://cryptologos.cc/logos/bybit-logo.png",
      balance: "15 Coins",
      isHeader: true,
    },
    {
      name: "XRP",
      icon: "https://cryptologos.cc/logos/xrp-xrp-logo.png",
      balance: "11.2231076",
    },
    {
      name: "USDT",
      icon: "https://cryptologos.cc/logos/tether-usdt-logo.png",
      balance: "11.2231076",
    },
    {
      name: "BTC",
      icon: "https://cryptologos.cc/logos/bitcoin-btc-logo.png",
      balance: "11.2231076",
    },
    {
      name: "ETH",
      icon: "https://cryptologos.cc/logos/ethereum-eth-logo.png",
      balance: "11.2231076",
    },
    {
      name: "XRP",
      icon: "https://cryptologos.cc/logos/xrp-xrp-logo.png",
      balance: "11.2231076",
    },
  ];

  return (
    <div className="relative space-y-8 pb-10">
      {/* 🌌 Ambient Background Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#B2A4FF]/10 blur-[120px] rounded-full pointer-events-none -z-10 animate-pulse" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#BAB3E7]/5 blur-[150px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-0 -right-20 w-80 h-80 bg-[#B2A4FF]/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      {/* 🚀 Header Section */}
      <div className="flex flex-col gap-2 relative">
        <h1 className="text-white text-3xl font-bold tracking-tight">
          Market <span className="text-[#B2A4FF]">Overview</span>
        </h1>
        <p className="text-[#555] text-sm font-medium uppercase tracking-widest">
          Real-time trading analytics & asset distribution
        </p>
      </div>

      {/* 📊 Chart Section */}
      <div className="group relative bg-[#1a1b21]/40 backdrop-blur-xl rounded-[32px] border border-white/5 overflow-hidden shadow-2xl transition-all hover:border-white/10 hover:shadow-[#B2A4FF]/5">
        {/* Top Glow Edge */}
        <div className="absolute top-0 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-[#B2A4FF]/30 to-transparent z-10" />

        {/* Chart Header Bar */}
        <div className="bg-[#1a1b21]/80 backdrop-blur-md border-b border-white/5 px-8 py-5 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-[16px] bg-gradient-to-br from-[#B2A4FF] to-[#BAB3E7] flex items-center justify-center text-black shadow-lg shadow-[#B2A4FF]/20">
              <TrendingUp size={24} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-[#B2A4FF] font-bold uppercase tracking-widest mb-0.5">
                Live Pair
              </span>
              <h2 className="text-white font-bold text-lg flex items-center gap-2">
                {selectedPair || "BTC/USDT"}{" "}
                <ChevronDown size={16} className="text-[#555]" />
              </h2>
            </div>
          </div>

          <div className="flex gap-10 overflow-x-auto no-scrollbar py-1">
            {[
              { label: "Mark", value: "1.5012", color: "text-white" },
              { label: "Oracle", value: "1.5011", color: "text-white" },
              {
                label: "24h Change",
                value: "-0.0421 -1.82%",
                color: "text-red-500",
              },
              { label: "24h Volume", value: "$33.9M", color: "text-white" },
              { label: "24h High", value: "1.6157", color: "text-green-500" },
              { label: "24h Low", value: "1.4757", color: "text-red-500" },
            ].map((stat, i) => (
              <div key={i} className="flex flex-col min-w-fit">
                <span className="text-[10px] text-[#555] uppercase font-bold tracking-widest mb-1">
                  {stat.label}
                </span>
                <span
                  className={`${stat.color} text-[15px] font-bold tabular-nums`}
                >
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* TradingView Chart Wrapper */}
        <div className="p-2 bg-black/20">
          {exchangeData && selectedPair ? (
            <TradingViewChart
              symbol={selectedPair}
              exchange={exchangeData.exchange?.toLowerCase() as ExchangeName}
              height={580}
              showHeader={false}
              className="border-0 bg-transparent rounded-b-[24px] overflow-hidden"
            />
          ) : (
            <div className="h-[580px] flex items-center justify-center">
              <div className="flex flex-col items-center gap-5">
                <Spinner />
                <div className="flex flex-col items-center">
                  <p className="text-white font-bold text-lg">
                    Syncing Exchange...
                  </p>
                  <p className="text-[#555] text-sm">
                    Fetching live market feed
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 💰 Balance Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="group relative bg-[#1a1b21]/40 backdrop-blur-xl rounded-[32px] border border-white/5 overflow-hidden shadow-2xl p-8 transition-all hover:border-white/10 hover:shadow-[#B2A4FF]/5"
          >
            {/* Subtle Glow Corner */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#B2A4FF]/5 blur-[40px] rounded-full pointer-events-none group-hover:bg-[#B2A4FF]/10 transition-all" />

            <div className="flex items-center gap-4 mb-10 relative">
              <div className="w-12 h-12 rounded-[18px] bg-white/5 border border-white/5 flex items-center justify-center text-[#B2A4FF] shadow-inner font-bold">
                <Wallet size={24} />
              </div>
              <div className="flex flex-col">
                <h3 className="text-white font-bold text-xl tracking-tight">
                  Available Balance
                </h3>
                <span className="text-[#555] text-xs font-medium uppercase tracking-widest">
                  Account {i === 1 ? "Primary" : "Secondary"}
                </span>
              </div>
            </div>

            <div className="space-y-4 relative">
              {balanceData.map((coin, index) => (
                <div
                  key={index}
                  className={`flex items-center justify-between p-4 rounded-2xl transition-all duration-300 ${
                    coin.isHeader
                      ? "bg-gradient-to-r from-white/10 to-transparent border border-white/10 shadow-lg"
                      : "hover:bg-white/[0.04] border border-transparent hover:border-white/5"
                  }`}
                >
                  <div className="flex items-center gap-5">
                    <div className="w-11 h-11 rounded-[14px] overflow-hidden bg-black/60 flex items-center justify-center border border-white/5 shadow-inner group-hover:scale-110 transition-transform">
                      <img
                        src={coin.icon}
                        alt={coin.name}
                        className="w-7 h-7 object-contain"
                      />
                    </div>
                    <div className="flex flex-col">
                      <span
                        className={`text-[16px] ${coin.isHeader ? "text-white font-bold" : "text-white/80 font-medium"}`}
                      >
                        {coin.name}
                      </span>
                      {!coin.isHeader && (
                        <span className="text-[10px] text-[#555] font-bold uppercase tabular-nums">
                          Main Wallet
                        </span>
                      )}
                    </div>
                  </div>

                  {coin.isHeader ? (
                    <div className="px-5 py-2 rounded-xl bg-[#B2A4FF] text-black text-[13px] font-black uppercase tracking-wider shadow-[0_0_15px_rgba(178,164,255,0.4)]">
                      {coin.balance}
                    </div>
                  ) : (
                    <div className="flex flex-col items-end">
                      <span className="text-white text-[16px] font-black tabular-nums tracking-tighter">
                        {coin.balance}
                      </span>
                      <span className="text-[#B2A4FF] text-[10px] font-bold">
                        $12,452.20
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
