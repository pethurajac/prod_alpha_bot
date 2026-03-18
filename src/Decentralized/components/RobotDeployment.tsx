"use client";

import { useEffect, useMemo } from "react";
import { Info, Loader2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { GetBotDetails } from "../../store/slices/botSlice";
import BotCard, { BotCardProps } from "./BotCard";

const RebotDeployment = () => {
  const dispatch = useAppDispatch();
  const { botDetails, botDetailsLoading, botDetailsError } = useAppSelector(
    (state) => state.bot,
  );

  const { activeCommonBotId, activeStrategyBotId } = useAppSelector(
    (state) => state.bot,
  );

  useEffect(() => {
    dispatch(GetBotDetails("decentralized"));
  }, [dispatch]);

  const { CommonBot, StrategyBot, AIBot } = useMemo(() => {
    if (!botDetails?.result)
      return { CommonBot: [], StrategyBot: [], AIBot: [] };
    const bots = botDetails.result.flatMap((category: any) =>
      category.subCategories?.flatMap(
        (sub: any) =>
          sub.templates?.map((tmp: any) => ({
            _id: tmp._id,
            title: tmp.title,
            // 👇 Correct category name coming from API
            strategy: category.categoryName,
            strategyKey: tmp.strategyKey,
            fields: tmp.fields ?? {},
            supportedExchanges: tmp.supportedExchanges ?? ["binance"],
          })) ?? [],
      ),
    );

    return {
      CommonBot: bots.filter((b: any) => {
        const s = b.strategy?.toLowerCase();
        return ["common", "basic", "common bot"].some((key) => s.includes(key));
      }),

      StrategyBot: bots.filter((b: any) => {
        const s = b.strategy?.toLowerCase();
        return ["strategy", "strategic", "advanced"].some((key) =>
          s.includes(key),
        );
      }),

      AIBot: bots.filter((b: any) => {
        const s = b.strategy?.toLowerCase();
        return ["ai", "ai bot", "artificial"].some((key) => s.includes(key));
      }),
    };
  }, [botDetails]);

  if (botDetailsLoading)
    return (
      <div className="relative min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#B2A4FF]/10 blur-[80px] rounded-full animate-pulse" />
        <div className="relative">
          <Loader2 className="w-12 h-12 text-[#B2A4FF] animate-spin stroke-[1]" />
          <div className="absolute inset-0 blur-lg bg-[#B2A4FF]/30 animate-pulse" />
        </div>
        <p className="text-[#555] text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">
          Initializing Neural Fleet...
        </p>
      </div>
    );

  if (botDetailsError)
    return (
      <div className="relative min-h-[60vh] flex flex-col items-center justify-center gap-6 p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 mb-2">
          <Info size={32} />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-black text-white uppercase tracking-tight">
            Deployment Interrupted
          </h3>
          <p className="text-[#555] text-xs max-w-xs mx-auto font-medium">
            {botDetailsError}
          </p>
        </div>
        <button
          onClick={() => dispatch(GetBotDetails("decentralized"))}
          className="group relative px-8 py-3 bg-white/5 border border-white/10 rounded-2xl overflow-hidden transition-all hover:border-[#B2A4FF]/50 active:scale-95"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#B2A4FF]/0 via-[#B2A4FF]/5 to-[#B2A4FF]/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          <span className="relative z-10 text-[10px] font-black uppercase tracking-widest text-white">
            Re-establish Uplink
          </span>
        </button>
      </div>
    );

  return (
    <div
      className="relative min-h-screen text-white p-2 sm:p-3 space-y-4 pb-10"
      translate="no"
    >
      {/* 🌌 Ambient Background Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#B2A4FF]/10 blur-[120px] rounded-full pointer-events-none -z-10 animate-pulse" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#BAB3E7]/5 blur-[150px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-0 -right-20 w-80 h-80 bg-[#B2A4FF]/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      {/* 🚀 Header Section */}
      <div className="flex flex-col gap-1 relative px-4 py-5 mb-4 overflow-hidden rounded-[20px] bg-white/[0.02] border border-white/5">
        {/* Animated Rays */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
          <div className="absolute top-0 -left-[20%] w-[60%] h-full bg-gradient-to-r from-transparent via-[#B2A4FF]/10 to-transparent rotate-[25deg] blur-3xl animate-[raySweep1_8s_infinite]" />
          <div className="absolute top-0 -left-[10%] w-[40%] h-full bg-gradient-to-r from-transparent via-[#BAB3E7]/10 to-transparent rotate-[15deg] blur-3xl animate-[raySweep2_12s_infinite]" />
        </div>

        <div className="relative z-10">
          <h1 className="text-white text-3xl font-black tracking-tighter leading-none mb-2">
            ROBOT{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#B2A4FF] via-[#BAB3E7] to-[#B2A4FF] animate-gradient-x">
              DEPLOYMENT
            </span>
          </h1>
          <div className="flex items-center gap-4">
            <div className="h-[2px] w-16 bg-gradient-to-r from-[#B2A4FF] to-transparent" />
            <p className="text-[#555] text-[11px] font-bold uppercase tracking-[0.4em]">
              Automated Algorithmic Execution Hub
            </p>
          </div>
        </div>
      </div>

      {/* ==== COMMON ROBOTS ==== */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <div className="space-y-1">
            <span className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em]">
              Standard Modules
            </span>
            <h2 className="text-xl font-black text-white tracking-tight uppercase">
              Common Robots
            </h2>
          </div>
          <div className="px-3 py-1 rounded-full bg-[#B2A4FF]/10 border border-[#B2A4FF]/20 text-[#B2A4FF] text-[10px] font-black uppercase">
            {CommonBot.length} Units available
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {CommonBot.length > 0 ? (
            CommonBot.map((bot: BotCardProps) => (
              <BotCard
                key={bot._id}
                {...bot}
                activeBotId={activeCommonBotId}
                categoryType="COMMON"
              />
            ))
          ) : (
            <div className="col-span-full py-12 rounded-[20px] bg-white/[0.02] border border-dashed border-white/10 flex flex-col items-center justify-center gap-2">
              <p className="text-[#555] text-xs font-black uppercase tracking-widest">
                No Common Robots Available
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ==== STRATEGIC ROBOTS ==== */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <div className="space-y-1">
            <span className="text-[#BAB3E7] text-[10px] font-black uppercase tracking-[0.2em]">
              Precision Intelligence
            </span>
            <h2 className="text-xl font-black text-white tracking-tight uppercase">
              Strategic Robots
            </h2>
          </div>
          <div className="px-3 py-1 rounded-full bg-[#BAB3E7]/10 border border-[#BAB3E7]/20 text-[#BAB3E7] text-[10px] font-black uppercase">
            {StrategyBot.length} Units available
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {StrategyBot.length > 0 ? (
            StrategyBot.map((bot: BotCardProps) => (
              <BotCard
                key={bot._id}
                {...bot}
                activeBotId={activeStrategyBotId}
                categoryType="STRATEGY"
              />
            ))
          ) : (
            <div className="col-span-full py-12 rounded-[20px] bg-white/[0.02] border border-dashed border-white/10 flex flex-col items-center justify-center gap-2">
              <p className="text-[#555] text-xs font-black uppercase tracking-widest">
                No Strategic Robots Available
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default RebotDeployment;
