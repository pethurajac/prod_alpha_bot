"use client";

import { ChevronDown, Loader2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { useDebounce } from "../hooks/useDebounce";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  exchangeList,
  getBot,
  GetBotDetails,
  getBotOrders,
  priceChartData,
  priceVolumeData,
  selectExchanges,
  updateBot,
  updateBotStopReasonStatus,
  UpdateStatus,
} from "../store/slices/botSlice";
import { ExchangeName } from "../utils/pairFormatter";

// import { socket } from "../utils/socket";
import BotCards from "./BotCards";
import { TradingViewChart } from "./TradingViewChart";
import dynamicPopup from "./popups/DynamicBotPopup";
import DataGrid from "./ui/DataGrid";
// Card components removed in favor of premium custom glassmorphic blocks
import {
  fetchNotifications,
  markNotificationRead,
} from "../store/slices/notificationSlice";
import { notificationSocket } from "../utils/notificationSocket";
import { botSocket } from "../utils/botSocket";

interface PricePoint {
  time: number;
  price: number;
}

interface VolumePoint {
  interval: string;
  volume: number;
}

interface PairInfo {
  pair: string;
  exchange: ExchangeName;
  displayText: string;
}

const DynamicBotPopup = dynamicPopup;
const BOT_TYPE = "mmbot";

export default function BotMonitor() {
  const dispatch = useAppDispatch();

  const {
    botDetails,
    botDetailsLoading,
    botDetailsError,
    loading: ordersLoading,
  } = useAppSelector((state) => state.bot);

  const exchanges = useAppSelector(selectExchanges);
  const { user } = useAppSelector((state) => state.auth);
  const { list: notifications } = useAppSelector(
    (state) => state.notifications,
  );

  const [bots, setBots] = useState<any[]>([]);
  const [selectedBot, setSelectedBot] = useState<any>(null);
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupFields, setPopupFields] = useState<any>({});
  const [popupTitle, setPopupTitle] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);
  // ✅ Add this state near your other useState
  const [buttonLoading, setButtonLoading] = useState<Record<string, string>>(
    {},
  );
  const buttonLoadingRef = useRef<Record<string, string>>({});

  // ✅ Keep ref in sync
  useEffect(() => {
    buttonLoadingRef.current = buttonLoading;
  }, [buttonLoading]);

  const prevSocketStatusRef = useRef<Record<string, string>>({});

  /** ✅ Fix: Clear loading state immediately when bot status updates */
  useEffect(() => {
    setButtonLoading((prev) => {
      const next = { ...prev };
      let changed = false;

      bots.forEach((bot) => {
        const action = next[bot._id];
        if (!action) return;

        // If we are "starting" and bot is now Running -> clear
        if (action === "start" && bot.status === "Running") {
          delete next[bot._id];
          changed = true;
        }

        // If we are "stopping" and bot is now Stopped -> clear
        if (action === "stop" && bot.status === "Stopped") {
          delete next[bot._id];
          changed = true;
        }
      });

      return changed ? next : prev;
    });
  }, [bots]);

  /** ✅ Socket data is ONLY for pnl + trades (not bot.status truth) */
  const [socketData, setSocketData] = useState<
    Record<string, { pnl: string; trade_execute: number; status: string }>
  >({});
  const activeBotRef = useRef<string | null>(null);
  const socketInitializedRef = useRef(false);

  const [orders, setOrders] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRPP] = useState(5);

  /** 🔥 used ONLY for "failed to start" */
  const socketTimeoutRef = useRef<Record<string, NodeJS.Timeout>>({});
  const lastToastRef = useRef<Record<string, number>>({});

  /** Orders filter debounce */
  const [userFilters, setUserFilters] = useState<any>({});
  const debouncedFilters = useDebounce(userFilters, 400);

  /** Pair selection */
  const [availablePairs, setAvailablePairs] = useState<PairInfo[]>([]);
  const [selectedPairInfo, setSelectedPairInfo] = useState<PairInfo | null>(
    null,
  );
  const [showPairDropdown, setShowPairDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [priceData, setPriceData] = useState<PricePoint[]>([]);
  const [volumeData, setVolumeData] = useState<VolumePoint[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [priceLoading, setPriceLoading] = useState(false);
  const [volumeLoading, setVolumeLoading] = useState(false);

  /** Normalization helpers */
  const normalizePair = (pair?: string) => pair?.trim().toUpperCase();
  const normalizeExchange = (ex?: string) => ex?.trim().toLowerCase();
  const normalizeStrategy = (strategy?: string) =>
    strategy?.trim().toLowerCase();

  /** ✅ Helper: Parse notification stop format */
  const parseStopMessage = (msg: string) => {
    if (!msg) return null;

    const parts = msg.split("|").map((p) => p.trim());
    if (parts.length < 4) return null;

    const [strategyRaw, exchangeRaw, pairRaw, ...reasonParts] = parts;

    return {
      strategyRaw,
      exchangeRaw,
      pairRaw,
      reason: reasonParts.join(" | "),
      strategy: normalizeStrategy(strategyRaw),
      exchange: normalizeExchange(exchangeRaw),
      pair: normalizePair(pairRaw),
    };
  };

  /** ✅ Helper: Match bot */
  const isBotMatch = (bot: any, parsed: any) => {
    return (
      normalizeStrategy(bot.strategy) === parsed.strategy &&
      normalizeExchange(bot.exchange) === parsed.exchange &&
      normalizePair(bot.pair) === parsed.pair
    );
  };

  /** ✅ Fetch notifications on mount */
  useEffect(() => {
    dispatch(fetchNotifications(BOT_TYPE));
  }, [dispatch]);

  /** ✅ Fetch exchange list */
  useEffect(() => {
    dispatch(exchangeList({ page: 1, limit: 10 }));
  }, [dispatch]);

  /** ✅ Fetch bot strategy metadata */
  useEffect(() => {
    dispatch(GetBotDetails("centralized"));
  }, [dispatch]);

  /** ✅ Build Pair Dropdown List */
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
          exchange: ex.exchange.toLowerCase() as ExchangeName,
          displayText: `${pair} (${ex.exchange.toUpperCase()})`,
        });
      });
    });

    setAvailablePairs(pairInfoList);

    if (pairInfoList.length > 0 && !selectedPairInfo) {
      setSelectedPairInfo(pairInfoList[0]);
    }
  }, [exchanges, selectedPairInfo]);

  /** ✅ Close dropdown on outside click */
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
  // =====================================================
  // ✅ NOTIFICATION HANDLER (SHARED)
  // =====================================================
  const handleBotStopNotification = (data: any, source: string) => {
    console.log(`📬 Notification from ${source}:`, data);

    const message = data.message || data.reason || "";
    let parsed = parseStopMessage(message);

    // ✅ Fallback: if parsing fails, still try to update the active bot or matching bot
    if (!parsed) {
      parsed = {
        strategyRaw: "Unknown",
        exchangeRaw: "Unknown",
        pairRaw: "Unknown",
        reason: message,
        strategy: "",
        exchange: "",
        pair: "",
      };
    }

    // ✅ if active bot matches, clear it
    if (activeBotRef.current) {
      setBots((prev) => {
        const activeBot = prev.find((b) => b._id === activeBotRef.current);
        if (!activeBot) return prev;

        if (isBotMatch(activeBot, parsed)) {
          activeBotRef.current = null;
        }

        return prev;
      });
    }
  };

  useEffect(() => {
    const handleGlobalNotification = (data: any) =>
      handleBotStopNotification(data, "User Backend");

    notificationSocket.on("notification", handleGlobalNotification);

    return () => {
      notificationSocket.off("notification", handleGlobalNotification);
    };
  }, []);
  // =====================================================
  // ✅ MAIN BOT SOCKET MANAGEMENT
  // =====================================================
  useEffect(() => {
    if (!user?._id) return;

    botSocket.connect(
      "https://mundiarch-live-mm-backend.tokenloopz.com",
      localStorage.getItem("token") || undefined,
    );

    const handleActiveBot = async (data: any) => {
      const d = typeof data === "string" ? JSON.parse(data) : data;
      console.log("📥 [Bot Monitor] active_bot received:", d);

      // Identify which bot this data belongs to
      let botId = activeBotRef.current;

      // Fallback: search for ID in the data if the ref is empty
      if (!botId) {
        botId = d.id || d.botId || d._id;
      }

      // Final fallback: try to match by strategy/pair if it's the right shape
      if (!botId && d.strategy && d.pair) {
        const matched = bots.find((b) => isBotMatch(b, d));
        if (matched) botId = matched._id;
      }

      if (!botId) {
        console.warn(
          "⚠️ Received active_bot data but couldn't identify the bot ID:",
          d,
        );
        return;
      }

      // Clear timeout
      if (socketTimeoutRef.current[botId]) {
        clearTimeout(socketTimeoutRef.current[botId]);
        delete socketTimeoutRef.current[botId];
      }

      const newStatus = d.status || "Running";
      const prevStatus = prevSocketStatusRef.current[botId];

      // Store live socket data
      setSocketData((prev) => ({
        ...prev,
        [botId]: {
          pnl: d.pnl ?? "0",
          trade_execute: d.trade_execute ?? 0,
          status: newStatus,
        },
      }));

      if (prevStatus === newStatus) return;

      prevSocketStatusRef.current[botId] = newStatus;

      if (newStatus === "Running") {
        // ✅ Suppress toast if manually starting (button loading) OR recently shown OR same as current
        const isManualStart = buttonLoadingRef.current[botId] === "start";
        const lastTime = lastToastRef.current[botId] || 0;
        const now = Date.now();

        if (!isManualStart && now - lastTime > 5000) {
          toast.success("Bot Running", {
            style: { backgroundColor: "#16a34a", color: "white" },
          });
          lastToastRef.current[botId] = now;
        }
        setButtonLoading((prev) => ({ ...prev, [botId]: "" }));
      }

      if (newStatus === "Stopped") {
        // ✅ Suppress toast if manually stopping (button loading) OR recently shown
        const isManualStop = buttonLoadingRef.current[botId];
        const lastTime = lastToastRef.current[botId] || 0;
        const now = Date.now();

        if (!isManualStop && now - lastTime > 5000) {
          toast.error("Bot Stopped", {
            style: { backgroundColor: "#ff3300ff", color: "white" },
          });
          lastToastRef.current[botId] = now;
        }
        await dispatch(fetchNotifications(BOT_TYPE));
        const res: any = await dispatch(getBot()).unwrap();
        const fetchedBots = res?.result ?? [];
        setBots(fetchedBots);
        // setBots((prev) =>
        //   prev.map((b) =>
        //     b._id === botId
        //       ? { ...b, status: "Stopped", stopReason: d.reason || "Stopped" }
        //       : b
        //   )
        // );

        // Only clear if it matches the current active bot
      }
      setButtonLoading((prev) => ({ ...prev, [botId]: "" }));
    };

    const handleConnect = () => {
      console.log("✅ Socket [Bot Monitor] Connected");
      if (activeBotRef.current || user?._id) {
        console.log("📡 Emitting Room Joins for user:", user?._id);
        const socket = botSocket.getSocket();
        if (socket) {
          socket.emit("CREATEROOM", user?._id);
          if (activeBotRef.current) {
            socket.emit("joinBotRoom", {
              userId: user?._id,
              botId: activeBotRef.current,
            });
          }
        }
      } else {
        console.log(
          "⚠️ Socket connected but user ID and activeBotRef are empty",
        );
      }
    };

    const handleBotNotification = (data: any) =>
      handleBotStopNotification(data, "MM Backend");

    botSocket.on("active_bot", handleActiveBot);
    botSocket.on("notification", handleBotNotification);
    botSocket.on("connected", handleConnect);

    // If already connected, join room now
    if (botSocket.isConnected()) {
      console.log(
        "📡 Emitting Room Joins (already connected) for user:",
        user?._id,
      );
      const socket = botSocket.getSocket();
      if (socket) {
        socket.emit("CREATEROOM", user?._id);
        if (activeBotRef.current) {
          socket.emit("joinBotRoom", {
            userId: user?._id,
            botId: activeBotRef.current,
          });
        }
      }
    }

    // CLEANUP
    return () => {
      console.log("🔌 Cleaning socket listeners...");
      botSocket.off("active_bot", handleActiveBot);
      botSocket.off("notification", handleBotNotification);
      botSocket.off("connected", handleConnect);
    };
  }, [user?._id]);

  // =====================================================
  // ✅ FETCH BOTS ON LOAD + APPLY STOP REASON FROM NOTIFICATIONS
  // =====================================================
  useEffect(() => {
    (async () => {
      try {
        const res: any = await dispatch(getBot()).unwrap();
        const fetchedBots = res?.result ?? [];

        setBots(fetchedBots);

        // ✅ Initialize status tracker to prevent redundant toasts on load
        fetchedBots.forEach((b: any) => {
          if (b._id) {
            prevSocketStatusRef.current[b._id] = b.status || "Stopped";
          }
        });

        // auto-connect any running bot
        const runningBot = fetchedBots.find((b: any) => b.status === "Running");
        if (runningBot) {
          activeBotRef.current = runningBot._id;

          // if (botSocket.getSocket()?.connected) {
          //   botSocket.getSocket()?.emit("CREATEROOM", {
          //     userId: user?._id,
          //     botId: runningBot._id,
          //   });
          // }
          if (botSocket.isConnected()) {
            console.log(
              "📡 Emitting Room Joins (initial fetch) for user:",
              user?._id,
            );
            const socket = botSocket.getSocket();
            if (socket) {
              socket.emit("CREATEROOM", user?._id);
              socket.emit("joinBotRoom", {
                userId: user?._id,
                botId: runningBot._id,
              });
            }
          }
        }
      } catch (error) {
        console.error("❌ Failed to fetch bots:", error);
      }
    })();
  }, [dispatch, user?._id]);

  // ✅ START / STOP HANDLER
  // =====================================================
  const handleStatusChange = async (id: string, newStatus: string) => {
    // console.log("newStatus1", newStatus)

    try {
      // ✅ Start loader for that bot
      setButtonLoading((prev) => ({
        ...prev,
        [id]: newStatus === "Running" ? "start" : "stop",
      }));

      const res = await dispatch(
        UpdateStatus({ id, status: newStatus }),
      ).unwrap();
      if (res.success) {
        toast.success(res.msg, {
          duration: 5000,
          style: { backgroundColor: "#16a34a", color: "white" },
        });
      }

      // ✅ MANUAL START (Resume)
      if (newStatus === "Running") {
        setBots((prev) =>
          prev.map((b) =>
            b._id === id ? { ...b, status: "Running", stopReason: "" } : b,
          ),
        );

        activeBotRef.current = id;

        // Ensure socket is connected and join room
        if (!botSocket.isConnected()) {
          console.log(
            "📡 [Bot Monitor] Socket not connected, forcing connect...",
          );
          botSocket.connect(
            "https://mundiarch-live-mm-backend.tokenloopz.com",
            localStorage.getItem("token") || undefined,
          );
        } else {
          console.log(
            "📡 [Bot Monitor] Emitting Room Joins (manual start) for user:",
            user?._id,
          );
          const socket = botSocket.getSocket();
          if (socket) {
            socket.emit("CREATEROOM", user?._id);
            socket.emit("joinBotRoom", {
              userId: user?._id,
              botId: id,
            });
          }
        }

        // ✅ only for "failed to start"
        socketTimeoutRef.current[id] = setTimeout(async () => {
          const isRunningFromSocket = socketData[id]?.status === "Running";

          if (!isRunningFromSocket) {
            // setBots((prev) =>
            //   prev.map((b) =>
            //     b._id === id
            //       ? {
            //         ...b,
            //         status: "Stopped",
            //         stopReason: "Failed to start - No socket response",
            //       }
            //       : b,
            //   ),
            // );

            activeBotRef.current = null;

            // ✅ Trigger notification fetch when bot fails to start
            dispatch(fetchNotifications(BOT_TYPE));
            // toast.error("Bot stopped", {
            //   duration: 5000,
            // });
            // ✅ Fetch bot details to update stopReason in BotCard
            const res: any = await dispatch(getBot()).unwrap();
            const fetchedBots = res?.result ?? [];
            setBots(fetchedBots);
          }

          // ✅ stop loader no matter what
          setButtonLoading((prev) => ({ ...prev, [id]: "" }));
          delete socketTimeoutRef.current[id];
        }, 8000);
      }
      // ✅ MANUAL STOP
      if (newStatus === "Stopped") {
        if (socketTimeoutRef.current[id]) {
          clearTimeout(socketTimeoutRef.current[id]);
          delete socketTimeoutRef.current[id];
        }

        activeBotRef.current = null;

        setSocketData((prev) => {
          const copy = { ...prev };
          delete copy[id];
          return copy;
        });

        // ✅ Poll for "Stopped" status (max 10 attempts)
        let attempts = 0;
        const maxAttempts = 10;
        let stopped = false;

        while (attempts < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 1000));

          await dispatch(fetchNotifications(BOT_TYPE));
          const res: any = await dispatch(getBot()).unwrap();
          const fetchedBots = res?.result ?? [];

          const currentBot = fetchedBots.find((b: any) => b._id === id);
          if (currentBot?.status === "Stopped") {
            setBots(fetchedBots);
            stopped = true;
            break;
          }

          // Update bots anyway to reflect "Stopping" or pnl changes while waiting
          setBots(fetchedBots);
          attempts++;
        }

        if (stopped) {
          toast.success("Bot Stopped", {
            duration: 5000,
            style: { backgroundColor: "#ef4444", color: "white" },
          });

          // ✅ Explicitly fetch latest state to ensure UI is perfect
          await dispatch(fetchNotifications(BOT_TYPE));
          const finalRes: any = await dispatch(getBot()).unwrap();
          setBots(finalRes?.result ?? []);
        } else {
          toast.error("Bot stop timed out", {
            style: { backgroundColor: "#ff3300ff", color: "white" },
          });
        }

        // ✅ stop loader
        setButtonLoading((prev) => ({ ...prev, [id]: "" }));
      }
      if (newStatus === "Stopping") {
        if (socketTimeoutRef.current[id]) {
          clearTimeout(socketTimeoutRef.current[id]);
          delete socketTimeoutRef.current[id];
        }

        setBots((prev) =>
          prev.map((b) =>
            b._id === id
              ? { ...b, status: "Stopped", stopReason: "Stopped by user" }
              : b,
          ),
        );

        activeBotRef.current = null;

        setSocketData((prev) => {
          const copy = { ...prev };
          delete copy[id];
          return copy;
        });
        toast.error("Bot Stopped", {
          duration: 5000,
          style: { backgroundColor: "#ff3300ff", color: "white" },
        });
        await dispatch(fetchNotifications(BOT_TYPE));
        const res: any = await dispatch(getBot()).unwrap();
        const fetchedBots = res?.result ?? [];
        setBots(fetchedBots);
        // ✅ stop loader
        setButtonLoading((prev) => ({ ...prev, [id]: "" }));
      }
      // console.log("newStatus", newStatus)
    } catch (error: any) {
      console.error("❌ Status change error:", error);

      let message = "Status update failed";

      if (typeof error === "string") {
        message = error;
      } else if (error?.data?.msg) {
        message = error.data.msg;
      } else if (error?.response?.data?.msg) {
        message = error.response.data.msg;
      } else if (error?.data?.message) {
        message = error.data.message;
      } else if (error?.response?.data?.message) {
        message = error.response.data.message;
      } else if (error?.message) {
        message = error.message;
      } else if (error?.msg) {
        message = error.msg;
      }

      toast.error(message, {
        style: { backgroundColor: "#ff3300ff", color: "white" },
      });

      // ✅ stop loader on error
      setButtonLoading((prev) => ({ ...prev, [id]: "" }));
    }
  };

  // =====================================================
  // ✅ EDIT BOT
  // =====================================================
  const handleEditBot = (bot: any) => {
    const template = botDetails?.result
      ?.flatMap((c: any) => c.subCategories || [])
      ?.flatMap((s: any) => s.templates || [])
      ?.find(
        (t: any) =>
          t.strategyKey?.toLowerCase() === bot.strategy?.toLowerCase(),
      );

    if (!template)
      return toast.error("Template metadata missing", {
        style: { backgroundColor: "#ff3300ff", color: "white" },
      });

    setPopupFields(template.fields || []);
    setPopupTitle(template.title || bot.strategy);
    setSelectedBot(bot);
    setPopupOpen(true);
  };

  // =====================================================
  // ✅ SUBMIT BOT CONFIG UPDATE
  // =====================================================
  const handleSubmit = async (updatedBot: any) => {
    try {
      setSaveLoading(true);

      await dispatch(updateBot(updatedBot)).unwrap();
      toast.success("Bot updated!✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      const refreshed: any = await dispatch(getBot()).unwrap();
      setBots(refreshed?.result || []);
      setPopupOpen(false);
    } catch {
      toast.error("Failed to update bot", {
        style: { backgroundColor: "#ff3300ff", color: "white" },
      });
    } finally {
      setSaveLoading(false);
    }
  };

  // =====================================================
  // ✅ PRICE + VOLUME CHART FETCH
  // =====================================================
  const fetchPriceChart = async () => {
    if (!selectedPairInfo) return;

    try {
      setPriceLoading(true);

      const payload = { pair: selectedPairInfo.pair };
      const res = await dispatch(priceChartData(payload as any)).unwrap();

      const formatted =
        Array.isArray(res.result) && res.result.length
          ? res.result.map((item: any, index: number) => {
              const timeStr = item.time;
              let ts: number;

              if (typeof timeStr === "string" && timeStr.includes(":")) {
                const [hours, minutes] = timeStr.split(":").map(Number);
                const today = new Date();
                ts = new Date(
                  today.getFullYear(),
                  today.getMonth(),
                  today.getDate(),
                  hours,
                  minutes,
                ).getTime();
              } else if (typeof item.time === "number") {
                ts = item.time < 1e12 ? item.time * 1000 : item.time;
              } else {
                ts = Date.parse(item.time);
              }

              return {
                time: ts + index,
                price: Number(item.price ?? 0),
              };
            })
          : [];

      setPriceData(formatted);
    } catch (err) {
      console.error("Price fetch error:", err);
      toast.error("Failed to fetch price data", {
        style: { backgroundColor: "#ff3300ff", color: "white" },
      });
    } finally {
      setPriceLoading(false);
    }
  };

  const fetchVolumeChart = async () => {
    if (!selectedPairInfo) return;

    try {
      setVolumeLoading(true);

      const payload = { pair: selectedPairInfo.pair };
      const res = await dispatch(priceVolumeData(payload as any)).unwrap();

      const formatted =
        Array.isArray(res.result) && res.result.length
          ? res.result.map((item: any) => ({
              interval: String(item.interval ?? "0"),
              volume: Number(item.volume ?? 0),
            }))
          : [];

      setVolumeData(formatted);
    } catch (err) {
      console.error("Volume fetch error:", err);
      toast.error("Failed to fetch volume data", {
        style: { backgroundColor: "#ff3300ff", color: "white" },
      });
    } finally {
      setVolumeLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedPairInfo) return;
    fetchPriceChart();
    fetchVolumeChart();
  }, [selectedPairInfo]);

  // =====================================================
  // ✅ FETCH ORDERS
  // =====================================================
  useEffect(() => {
    (async () => {
      try {
        const result: any = await dispatch(
          getBotOrders({
            page,
            limit: rowsPerPage,
            search: debouncedFilters,
          }),
        ).unwrap();

        setOrders(result?.result?.data ?? []);
        setTotalPages(Math.ceil((result?.result?.count ?? 0) / rowsPerPage));
      } catch (error) {
        console.error("❌ Failed to load orders:", error);
        toast.error("Failed to load orders", {
          style: { backgroundColor: "#ff3300ff", color: "white" },
        });
      }
    })();
  }, [page, rowsPerPage, debouncedFilters, dispatch]);

  const exchangeOptions = useMemo(() => {
    if (!exchanges?.length) return [];
    return Array.from(
      new Set(exchanges.map((e: any) => e.exchange.toLowerCase())),
    );
  }, [exchanges]);

  const pairOptions = useMemo(() => {
    if (!availablePairs?.length) return [];
    return Array.from(new Set(availablePairs.map((p) => p.pair)));
  }, [availablePairs]);

  const columns = [
    { key: "order_id", label: "Order ID" },
    {
      key: "pair",
      label: "Pair",
      filterType: "dropdown",
      filterOptions: pairOptions,
    },
    {
      key: "exchange",
      label: "Exchange",
      filterType: "dropdown",
      filterOptions: exchangeOptions,
      renderCell: (row: any) => (
        <span className="uppercase">{row.exchange}</span>
      ),
    },
    { key: "qty", label: "Qty" },
    {
      key: "side",
      label: "Side",
      filterType: "dropdown",
      filterOptions: ["buy", "sell"],
      renderCell: (row: any) => (
        <span className="uppercase px-2">{row.side}</span>
      ),
    },
    {
      key: "strategy",
      label: "Strategy",
      filterType: "dropdown",
      filterOptions: [
        "steadyBrush",
        "randomBrush",
        "depthBrush",
        "flash",
        "naturalBrush",
        "targetDown",
        "targetLift",
        "ammMode",
      ],
    },
    { key: "price", label: "Price" },
    {
      key: "createdAt",
      label: "Date",
      filterType: "date",
      renderCell: (row: any) => {
        if (!row.createdAt) return "--";
        const date = new Date(row.createdAt);
        return (
          <span>
            {date.toLocaleString("en-IN", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: false,
            })}
          </span>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      filterType: "dropdown",
      filterOptions: ["open", "filled", "cancelled"],
    },
  ];

  // =====================================================
  // ✅ LOADING STATES
  // =====================================================
  if (botDetailsLoading)
    return (
      <div className="text-white p-4 mt-10 flex items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );

  if (botDetailsError)
    return (
      <div className="text-white p-4 mt-10 text-center">
        Error: {botDetailsError}
      </div>
    );

  // =====================================================
  // ✅ UI
  // =====================================================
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
            MONITOR
          </span>
        </h1>
        <div className="flex items-center gap-3">
          <div className="h-[1px] w-12 bg-gradient-to-r from-[#B2A4FF] to-transparent" />
          <p className="text-[#555] text-[10px] font-bold uppercase tracking-[0.3em]">
            Real-time execution & performance analysis
          </p>
        </div>
      </div>

      <BotCards
        title="Your Bots"
        bots={bots}
        botType="any"
        onEdit={handleEditBot}
        onStatusChange={handleStatusChange}
        botSocketData={socketData}
        buttonLoading={buttonLoading}
        onClearStopReason={async (id) => {
          try {
            // 1. Find the bot
            const bot = bots.find((b) => b._id === id);

            // 2. Find matching notification
            if (bot && bot.stopReason) {
              const matchingNotification = notifications?.result?.find(
                (n: any) => {
                  if (n.seen) return false;
                  // Match by exact reason string or parsed strategy/pair
                  const parsed = parseStopMessage(n.message || "");
                  if (parsed && isBotMatch(bot, parsed)) return true;

                  // Fallback: Check if message contains the exact stop reason
                  return n.message?.includes(bot.stopReason);
                },
              );

              // 3. Mark notification as read if found
              if (matchingNotification) {
                await dispatch(
                  markNotificationRead({
                    id: matchingNotification.id,
                    botType: BOT_TYPE,
                  }),
                ).unwrap();
              }
            }

            await dispatch(
              updateBotStopReasonStatus({ id, stopReasonStatus: false }),
            ).unwrap();

            toast.success("Stop reason cleared", {
              style: { backgroundColor: "#16a34a", color: "white" },
            });

            // Refresh bot list
            const res: any = await dispatch(getBot()).unwrap();
            setBots(res?.result ?? []);

            // Refresh notifications too to update the badge count
            dispatch(fetchNotifications(BOT_TYPE));
          } catch (error: any) {
            toast.error(error || "Failed to clear stop reason", {
              style: { backgroundColor: "#ff3300ff", color: "white" },
            });
          }
        }}
      />

      {/* Live TradingView Chart */}
      {selectedPairInfo && (
        <div className="relative group bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-2xl transition-all hover:border-white/10">
          <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <h3 className="text-[#B2A4FF] text-xs font-black uppercase tracking-widest">
                Live Market Engine
              </h3>
              <p className="text-white text-2xl font-black tracking-tight">
                Real-time Performance
              </p>
            </div>

            {availablePairs.length > 1 ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowPairDropdown(!showPairDropdown)}
                  className="flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all font-bold text-sm tracking-tight"
                >
                  <span className="text-[#B2A4FF]">
                    {selectedPairInfo.displayText}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-300 ${showPairDropdown ? "rotate-180 text-[#B2A4FF]" : "text-white/40"}`}
                  />
                </button>

                {showPairDropdown && (
                  <div className="absolute top-full right-0 mt-3 bg-[#1a1b21] border border-white/10 rounded-2xl shadow-2xl z-[100] min-w-[280px] max-h-[400px] overflow-hidden backdrop-blur-2xl">
                    <div className="p-2 overflow-y-auto max-h-[380px] custom-scrollbar">
                      {availablePairs.map((pairInfo, idx) => (
                        <button
                          key={`${pairInfo.exchange}-${pairInfo.pair}-${idx}`}
                          onClick={() => {
                            setSelectedPairInfo(pairInfo);
                            setShowPairDropdown(false);
                          }}
                          className={`w-full text-left px-4 py-3 rounded-xl transition-all text-xs font-bold flex items-center justify-between group/item ${
                            selectedPairInfo.pair === pairInfo.pair &&
                            selectedPairInfo.exchange === pairInfo.exchange
                              ? "bg-[#B2A4FF] text-black"
                              : "text-white/60 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          {pairInfo.displayText}
                          {selectedPairInfo.pair === pairInfo.pair &&
                            selectedPairInfo.exchange === pairInfo.exchange && (
                              <div className="w-1.5 h-1.5 rounded-full bg-black shadow-[0_0_8px_rgba(0,0,0,0.5)]" />
                            )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl font-bold text-sm text-[#B2A4FF]">
                {selectedPairInfo.displayText}
              </div>
            )}
          </div>

          <div className="p-6 pt-0">
            <div className="relative rounded-2xl overflow-hidden border border-white/5 bg-black/20">
              <TradingViewChart
                symbol={selectedPairInfo.pair}
                exchange={selectedPairInfo.exchange}
                height={450}
              />
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Price chart */}
        <div className="group relative bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-2xl transition-all hover:border-white/10">
          <div className="p-6 flex flex-row items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-widest text-[#B2A4FF]">
                Market Volatility
              </h3>
              <p className="text-white text-lg font-black tracking-tight">
                Price vs Trades
              </p>
            </div>

            {selectedPairInfo && (
              <div className="flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-[#B2A4FF] uppercase tracking-wider">
                <span>{selectedPairInfo.pair}</span>
              </div>
            )}
          </div>

          <div className="p-6 pt-0">
            {priceLoading ? (
              <div className="h-[300px] flex items-center justify-center text-white/20 font-bold uppercase tracking-widest text-[10px]">
                <Loader2 className="animate-spin mr-2" size={14} /> Syncing
                Market Hub...
              </div>
            ) : priceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart
                  data={priceData}
                  margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#B2A4FF" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#B2A4FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.03)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="time"
                    type="number"
                    scale="time"
                    domain={["auto", "auto"]}
                    tickFormatter={(v) =>
                      new Date(v).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    }
                    tick={{
                      fill: "rgba(255,255,255,0.3)",
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{
                      fill: "rgba(255,255,255,0.3)",
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                    domain={([min, max]) => [min * 0.999, max * 1.001]}
                    tickFormatter={(v) => Number(v).toFixed(4)}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(26, 27, 33, 0.85)",
                      borderRadius: "16px",
                      border: "1px solid rgba(255,255,255,0.1)",
                      backdropFilter: "blur(16px)",
                      boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
                    }}
                    itemStyle={{
                      color: "#B2A4FF",
                      fontWeight: 900,
                      fontSize: 12,
                    }}
                    labelStyle={{
                      color: "rgba(255,255,255,0.4)",
                      fontWeight: 700,
                      fontSize: 10,
                      marginBottom: 4,
                    }}
                    formatter={(value: any) => [
                      `$${Number(value).toFixed(6)}`,
                      "PRICE",
                    ]}
                    labelFormatter={(label) =>
                      new Date(label).toLocaleTimeString()
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="price"
                    stroke="#B2A4FF"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{
                      r: 6,
                      fill: "#B2A4FF",
                      stroke: "#fff",
                      strokeWidth: 2,
                    }}
                    isAnimationActive={true}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-white/20 font-bold uppercase tracking-widest text-[10px]">
                No price data
              </div>
            )}
          </div>
        </div>

        {/* volume chart */}
        <div className="group relative bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-2xl transition-all hover:border-white/10">
          <div className="p-6 flex flex-row items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-widest text-[#B2A4FF]">
                Injection Engine
              </h3>
              <p className="text-white text-lg font-black tracking-tight">
                Volume Stats
              </p>
            </div>

            {selectedPairInfo && (
              <div className="flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-[#B2A4FF] uppercase tracking-wider">
                <span>{selectedPairInfo.pair}</span>
              </div>
            )}
          </div>

          <div className="p-6 pt-0">
            {volumeLoading ? (
              <div className="h-[300px] flex items-center justify-center text-white/20 font-bold uppercase tracking-widest text-[10px]">
                <Loader2 className="animate-spin mr-2" size={14} /> Scanning
                Intervals...
              </div>
            ) : volumeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={volumeData}
                  margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.03)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="interval"
                    tick={{
                      fill: "rgba(255,255,255,0.3)",
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{
                      fill: "rgba(255,255,255,0.3)",
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(26, 27, 33, 0.85)",
                      borderRadius: "16px",
                      border: "1px solid rgba(255,255,255,0.1)",
                      backdropFilter: "blur(16px)",
                    }}
                    itemStyle={{
                      color: "#B2A4FF",
                      fontWeight: 900,
                      fontSize: 12,
                    }}
                    labelStyle={{
                      color: "rgba(255,255,255,0.4)",
                      fontWeight: 700,
                      fontSize: 10,
                    }}
                  />
                  <Bar
                    dataKey="volume"
                    fill="#B2A4FF"
                    barSize={20}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-white/20 font-bold uppercase tracking-widest text-[10px]">
                No volume data
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Orders table */}
      <div className="group relative bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-2xl transition-all hover:border-white/10">
        <div className="p-6">
          <div className="flex flex-col gap-1 mb-8">
            <h3 className="text-[#B2A4FF] text-xs font-black uppercase tracking-widest">
              Execution Logs
            </h3>
            <p className="text-white text-2xl font-black tracking-tight">
              Executed Orders
            </p>
          </div>

          <div className="relative">
            <DataGrid
              title=" "
              data={orders}
              columns={columns as any}
              loading={ordersLoading}
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(val) => {
                setRPP(val);
                setPage(1);
              }}
              onFilterChange={(filters) => {
                const normalizedFilters = { ...filters };

                if (filters.createdAt) {
                  const [year, month, day] = filters.createdAt.split("-");
                  normalizedFilters.createdAt = `${day}-${month}-${year}`;
                }

                setUserFilters(normalizedFilters);
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {popupOpen && selectedBot && (
        <DynamicBotPopup
          isOpen={popupOpen}
          onClose={() => setPopupOpen(false)}
          bot={selectedBot}
          fields={popupFields}
          title={popupTitle}
          onSubmit={handleSubmit}
          Loading={saveLoading}
        />
      )}
    </div>
  );
}
