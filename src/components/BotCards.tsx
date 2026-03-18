import { AlertCircle, Loader2, Pencil, Play } from "lucide-react";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { Bot } from "../types/bot";
import { firstCapital } from "../utils/firstCapital";

interface BotCardsProps {
  title: string;
  bots: Bot[] | undefined;
  botType: "common" | "strategic" | "ai" | "any";
  botSocketData?: Record<
    string,
    { pnl: string; trade_execute: number; status: string }
  >;
  buttonLoading?: Record<string, string>; // 'start' | 'stop'
  onStatusChange: (id: string, newStatus: string) => void;
  onEdit: (bot: Bot, type: "common" | "strategic" | "ai" | "any") => void;
  onClearStopReason?: (id: string) => void | Promise<void>;
  disableEdit?: boolean;
}

export default function BotCards({
  bots = [],
  botType,
  botSocketData = {},
  buttonLoading = {},
  onStatusChange,
  onEdit,
  onClearStopReason,
  disableEdit = false,
}: BotCardsProps) {
  if (!bots || bots.length === 0) return null;

  const handleEditClick = (bot: any) => {
    if (disableEdit) {
      toast.error("Please wait while bot configuration is loading...", {
        style: { backgroundColor: "#ff3300ff", color: "white" },
      });
      return;
    }
    onEdit(bot, botType);
  };

  return (
    <div className="space-y-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3 mt-3 w-full">
      {bots.map((bot: any) => {
        const socketInfo = botSocketData?.[bot._id] ?? {};
        const pnl =
          socketInfo.pnl !== undefined && socketInfo.pnl !== null
            ? socketInfo.pnl
            : bot.pnl;

        const trades =
          socketInfo.trade_execute !== undefined &&
          socketInfo.trade_execute !== null
            ? socketInfo.trade_execute
            : (bot.executedOrders ?? 0);

        const currentStatus = bot.status;

        const isRunning = currentStatus === "Running";
        const isStopped = currentStatus === "Stopped";
        const isStopping = currentStatus === "Stopping";

        const loadingAction = buttonLoading?.[bot._id]; // "start" | "stop"
        const isLoading = !!loadingAction;

        return (
          <div
            key={bot._id}
            className="group relative bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-xl p-6 flex flex-col justify-between transition-all duration-300 hover:border-white/10 hover:-translate-y-1"
          >
            {/* Subtle Glow */}
            <div
              className={`absolute inset-x-0 bottom-0 h-1 transition-opacity opacity-0 group-hover:opacity-100 ${
                isRunning
                  ? "bg-gradient-to-r from-transparent via-green-500/30 to-transparent"
                  : "bg-gradient-to-r from-transparent via-[#B2A4FF]/30 to-transparent"
              }`}
            />

            {/* Header Rows */}
            <div className="flex justify-between items-start mb-6">
              <div className="space-y-1">
                <h3 className="text-white text-lg font-black tracking-tight group-hover:text-[#B2A4FF] transition-colors capitalize">
                  {bot.strategy || "-"}
                </h3>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]" />
                  <p className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em]">
                    {bot.exchange || "-"}
                  </p>
                </div>
              </div>
              <span
                className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap border ${
                  isRunning
                    ? "bg-green-500/10 text-green-500 border-green-500/20"
                    : isStopping
                      ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                      : "bg-red-500/10 text-red-500 border-red-500/20"
                }`}
              >
                {currentStatus}
              </span>
            </div>

            {/* 🔥 Show Stop Reason if bot stopped unexpectedly */}
            {isStopped && bot.stopReason && bot.stopReasonStatus && (
              <div className="mb-6 p-3 bg-red-500/5 border border-red-500/10 rounded-xl relative overflow-hidden group/error">
                <div className="absolute inset-0 bg-red-500/5 opacity-0 group-hover/error:opacity-100 transition-opacity" />
                <div className="relative flex items-start gap-3">
                  <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">
                        System Halt Reason
                      </p>
                      <button
                        type="button"
                        onClick={() => onClearStopReason?.(bot._id)}
                        className="text-red-500/40 hover:text-red-500 transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="text-xs text-red-500/70 leading-relaxed font-medium line-clamp-2">
                      {bot.stopReason}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Details Grid */}
            <div className="space-y-4 mb-8">
              {/* Pair */}
              <div className="flex items-center justify-between group/row">
                <span className="text-white/30 text-[10px] font-bold uppercase tracking-widest group-hover/row:text-white/50 transition-colors">
                  Target Asset
                </span>
                <span className="text-white font-black text-xs tracking-tight bg-white/5 px-2 py-1 rounded-lg border border-white/5">
                  {bot.pair || "-"}
                </span>
              </div>

              {/* Stats Highlights */}
              <div className="grid grid-cols-2 gap-3 py-4 border-y border-white/5">
                <div className="space-y-1">
                  <p className="text-white/30 text-[9px] font-bold uppercase tracking-widest">
                    Accumulated PNL
                  </p>
                  <p className="text-[#B2A4FF] font-black text-sm tabular-nums">
                    {pnl}
                  </p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-white/30 text-[9px] font-bold uppercase tracking-widest">
                    Executions
                  </p>
                  <p className="text-white font-black text-sm tabular-nums">
                    {trades}
                  </p>
                </div>
              </div>

              {/* Config dynamic fields */}
              <div className="space-y-2.5">
                {Object.entries(bot.config ?? {}).map(([key, value]) => {
                  const excludedFields = [
                    "status",
                    "pnl",
                    "trade_execute",
                    "runningTime",
                    "launchMode",
                    "priceModel",
                    "strategy",
                  ];
                  if (excludedFields.includes(key)) return null;
                  if (
                    key === "startAt" &&
                    bot.config.launchMode === "Immediate"
                  )
                    return null;
                  if (
                    key === "fixedPrice" &&
                    bot.config.priceModel === "Current"
                  )
                    return null;

                  return (
                    <div
                      key={key}
                      className="flex justify-between items-center group/field"
                    >
                      <span className="text-white/30 text-[9px] font-bold uppercase tracking-widest group-hover/field:text-white/50 transition-colors">
                        {firstCapital(key)}
                      </span>
                      <span className="text-white/80 font-bold text-[11px]">
                        {key === "priceDiffThreshold"
                          ? `${String(value)}%`
                          : String(value)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <Button
                variant="premium"
                loading={loadingAction === "start"}
                loadingText="Resuming..."
                disabled={isLoading || !isStopped}
                onClick={() => onStatusChange(bot._id, "Running")}
                className="flex-1 h-12 rounded-xl text-[11px] shadow-green-500/10"
              >
                {!isLoading && (
                  <>
                    <Play size={14} fill="currentColor" className="mr-2" />{" "}
                    Resume Hub
                  </>
                )}
              </Button>

              <button
                disabled={isLoading || !isRunning}
                onClick={() => onStatusChange(bot._id, "Stopped")}
                className="flex-1 h-12 rounded-xl bg-white/5 border border-white/10 text-white font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all hover:bg-white/10 hover:border-white/20 active:scale-[0.98] disabled:opacity-30"
              >
                {isStopping || loadingAction === "stop" ? (
                  <>
                    <Loader2 className="animate-spin h-4 w-4" /> Halting...
                  </>
                ) : (
                  "Kill Signal"
                )}
              </button>

              <button
                disabled={isRunning || isStopping || disableEdit}
                onClick={() => handleEditClick(bot)}
                className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 text-white/40 flex items-center justify-center transition-all hover:bg-[#B2A4FF] hover:text-black hover:border-[#B2A4FF] disabled:opacity-20 group/edit"
                title="Modify Logic"
              >
                <Pencil
                  size={16}
                  className="group-hover/edit:rotate-12 transition-transform"
                />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
