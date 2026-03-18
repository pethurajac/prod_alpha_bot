"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { exchangeList, GetBotDetails } from "../store/slices/botSlice";
import BotCard from "./ui/BotCard";

type Admin = {
  _id?: string;
  id?: number;
  account: string;
  identity: string;
  name: string;
  exchange?: string;
  api?: string;
  secret?: string;
  user_id?: string;
  status?: string;
  pair?: string | string[];
};

type ExchangeData = {
  _id: string;
  exchange: string;
  pair: string | string[];
  status: string;
};

const RebotDeployment = () => {
  const dispatch = useAppDispatch();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [exchangeData, setExchangeData] = useState<ExchangeData[]>([]);
  const [availablePairs, setAvailablePairs] = useState<string[]>([]);
  const [selectedExchange, setSelectedExchange] = useState<string>("");

  const nav = useNavigate();
  const { botDetails, botDetailsLoading, botDetailsError } = useAppSelector(
    (state) => state.bot,
  );

  useEffect(() => {
    dispatch(GetBotDetails("centralized"));
  }, [dispatch]);

  const { CommonBot, StrategyBot, AIBot } = useMemo(() => {
    if (!botDetails?.result)
      return { CommonBot: [], StrategyBot: [], AIBot: [] };

    const bots = botDetails.result.flatMap(
      (category: any) =>
        category.subCategories?.flatMap((sub: any) =>
          sub.templates?.map((tmp: any) => ({
            _id: tmp._id,
            title: tmp.title,
            strategy: category.categoryName,
            strategyKey: tmp.strategyKey,
            description: tmp.description,
            fields: tmp.fields ?? {}, // 🔥 Full field metadata
            supportedExchanges: tmp.supportedExchanges ?? ["binance"],
          })),
        ) ?? [],
    );

    return {
      CommonBot: bots.filter((b: any) => b.strategy === "Common Bot"),
      StrategyBot: bots.filter((b: any) => b.strategy === "Strategy Bot"),
      AIBot: bots.filter((b: any) => b.strategy === "AI Bot"),
    };
  }, [botDetails]);

  const fetchUserDetails = async () => {
    try {
      const payload = {
        page: 1,
        limit: 100, // Get all exchanges
      };

      const resultAction = await dispatch(exchangeList(payload)).unwrap();
      const exchanges = resultAction?.data || [];

      // Store all exchange data
      setExchangeData(exchanges);

      // Get approved exchanges
      const approvedExchanges = exchanges.filter(
        (ex: ExchangeData) => ex.status?.toLowerCase() === "approved",
      );

      if (approvedExchanges.length === 0) {
        const firstExchange = exchanges[0];
        const status = firstExchange?.status;

        if (status === "Pending") {
          toast.error(
            "Your exchange API key status is pending. Please view exchange list.",
            {
              duration: 3000,
              style: { backgroundColor: "#ff3300ff", color: "white" },
            },
          );

          setTimeout(() => {
            nav("/user-background-settings");
          }, 3000);
          return;
        }

        if (status?.toLowerCase() === "cancelled") {
          toast.error(
            "Your exchange API key request was cancelled. Please check exchange list.",
            {
              duration: 3000,
              style: { backgroundColor: "#ff3300ff", color: "white" },
            },
          );
          return;
        }
      }

      // Extract pairs from approved exchanges
      if (approvedExchanges.length > 0) {
        // Use first approved exchange by default
        const firstApproved = approvedExchanges[0];
        setSelectedExchange(firstApproved.exchange);

        // Extract pairs (handle both array and string formats)
        let pairs: string[] = [];

        if (firstApproved.pair) {
          if (typeof firstApproved.pair === "string") {
            // Split comma-separated string
            pairs = firstApproved.pair.split(",").map((p) => p.trim());
          } else if (Array.isArray(firstApproved.pair)) {
            // Use array directly
            pairs = firstApproved.pair;
          }
        }

        setAvailablePairs(pairs);
      }
    } catch (error) {
      console.error("❌ fetchUserDetails failed:", error);
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, []);

  // Function to get pairs for a specific exchange
  const getPairsForExchange = (exchangeName: string): string[] => {
    const exchange = exchangeData.find(
      (ex) =>
        ex.exchange.toLowerCase() === exchangeName.toLowerCase() &&
        ex.status?.toLowerCase() === "approved",
    );

    if (!exchange || !exchange.pair) return [];

    if (typeof exchange.pair === "string") {
      return exchange.pair.split(",").map((p) => p.trim());
    } else if (Array.isArray(exchange.pair)) {
      return exchange.pair;
    }

    return [];
  };

  if (botDetailsLoading)
    return (
      <div className="text-white min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );

  if (botDetailsError)
    return (
      <div className="text-white min-h-screen flex flex-col items-center justify-center">
        <p>Error: {botDetailsError}</p>
        <button
          onClick={() => dispatch(GetBotDetails("centralized"))}
          className="bg-blue-600 mt-3 px-4 py-2 rounded"
        >
          Retry
        </button>
      </div>
    );

  return (
    <div
      className="relative min-h-screen text-white p-4 sm:p-8 space-y-10 pb-20"
      translate="no"
    >
      {/* 🌌 Ambient Background Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#B2A4FF]/10 blur-[120px] rounded-full pointer-events-none -z-10 animate-pulse" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#BAB3E7]/5 blur-[150px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-0 -right-20 w-80 h-80 bg-[#B2A4FF]/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      {/* 🚀 Page Header */}
      <div className="flex flex-col gap-2 relative px-2">
        <h1 className="text-white text-4xl font-black tracking-tighter">
          BOT{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#B2A4FF] to-[#BAB3E7]">
            DEPLOYMENT
          </span>
        </h1>
        <div className="flex items-center gap-3">
          <div className="h-[1px] w-12 bg-gradient-to-r from-[#B2A4FF] to-transparent" />
          <p className="text-[#555] text-[10px] font-bold uppercase tracking-[0.3em]">
            Automated execution & strategy engine
          </p>
        </div>
      </div>

      {/* 📡 Status Board: Exchanges & Pairs */}
      {exchangeData.length > 0 && (
        <div className="relative group bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-2xl p-6 transition-all hover:border-white/10">
          <div className="absolute inset-0 bg-gradient-to-br from-[#B2A4FF]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-[#B2A4FF] text-[18px] font-black uppercase tracking-widest">
                Network Status
              </h3>
              <div className="flex items-center gap-3">
                <div className="h-[1px] w-5 bg-gradient-to-r from-[#B2A4FF] to-transparent" />
                <p className="text-white/40 text-[10px] uppercase font-bold tracking-wider -ml-2">
                  Approved Exchanges & Real-time Pairs
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {exchangeData
                .filter((ex) => ex.status?.toLowerCase() === "approved")
                .map((ex) => {
                  const pairs = getPairsForExchange(ex.exchange);
                  return (
                    <div
                      key={ex._id}
                      className="flex items-center gap-3 bg-white/5 px-4 py-2.5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors"
                    >
                      <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]" />
                      <div className="flex flex-col">
                        <span className="text-[11px] font-black text-white">
                          {ex.exchange.toUpperCase()}
                        </span>
                        <span className="text-[9px] text-[#555] font-bold">
                          {pairs.length > 0 ? pairs.join(", ") : "SYNCING..."}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* 🤖 Bot Categories */}
      <div className="space-y-16">
        {CommonBot.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 px-2">
              <h2 className="text-white text-xl font-black uppercase tracking-widest">
                Common <span className="text-[#B2A4FF]">Bot</span>
              </h2>
              <div className="flex-1 h-[1px] bg-gradient-to-r from-white/10 to-transparent" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
              {CommonBot.map((bot: any) => (
                <BotCard
                  key={bot._id}
                  {...bot}
                  exchangeData={exchangeData}
                  availablePairs={availablePairs}
                  getPairsForExchange={getPairsForExchange}
                />
              ))}
            </div>
          </div>
        )}

        {StrategyBot.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 px-2">
              <h2 className="text-white text-xl font-black uppercase tracking-widest">
                Strategy <span className="text-[#B2A4FF]">Bot</span>
              </h2>
              <div className="flex-1 h-[1px] bg-gradient-to-r from-white/10 to-transparent" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
              {StrategyBot.map((bot: any) => (
                <BotCard
                  key={bot._id}
                  {...bot}
                  exchangeData={exchangeData}
                  availablePairs={availablePairs}
                  getPairsForExchange={getPairsForExchange}
                />
              ))}
            </div>
          </div>
        )}

        {AIBot.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 px-2">
              <h2 className="text-white text-xl font-black uppercase tracking-widest">
                AI <span className="text-[#B2A4FF]">Bot</span>
              </h2>
              <div className="flex-1 h-[1px] bg-gradient-to-r from-white/10 to-transparent" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
              {AIBot.map((bot: any) => (
                <BotCard
                  key={bot._id}
                  {...bot}
                  exchangeData={exchangeData}
                  availablePairs={availablePairs}
                  getPairsForExchange={getPairsForExchange}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RebotDeployment;
