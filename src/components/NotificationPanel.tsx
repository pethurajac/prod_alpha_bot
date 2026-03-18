import { Button } from "../components/ui/button";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../store/slices/notificationSlice";

import {
  AlertCircle,
  Bell,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Info,
  XCircle,
} from "lucide-react";

import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "../components/ui/tooltip";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export function NotificationPanel() {
  const dispatch = useAppDispatch();
  const { list: notifications, loading } = useAppSelector(
    (state) => state.notifications,
  );

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const BOT_TYPE = "mmbot";

  // Fetch notifications on component mount
  useEffect(() => {
    dispatch(fetchNotifications(BOT_TYPE));
  }, [dispatch]);

  // Sort notifications by createdAt in descending order (newest first)
  const items = [...(notifications?.result || [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(items.length / rowsPerPage));
  const startIndex = (page - 1) * rowsPerPage;
  const paginatedItems = items.slice(startIndex, startIndex + rowsPerPage);

  // Mark single notification as read
  const markRead = async (id?: string) => {
    if (!id) return;
    try {
      await dispatch(markNotificationRead({ id, botType: BOT_TYPE })).unwrap();
      dispatch(fetchNotifications(BOT_TYPE));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      await dispatch(markAllNotificationsRead(BOT_TYPE)).unwrap();
      dispatch(fetchNotifications(BOT_TYPE));
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  const formatTimestamp = (date?: string) => {
    if (!date) return "";
    const d = new Date(date);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  };

  const getIcon = (type?: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-emerald-400" />;
      case "warning":
        return <AlertCircle className="h-5 w-5 text-amber-400" />;
      case "error":
        return <XCircle className="h-5 w-5 text-rose-500" />;
      default:
        return <Info className="h-5 w-5 text-sky-400" />;
    }
  };

  const getTypeStyles = (type?: string) => {
    switch (type) {
      case "success":
        return "border-emerald-500/20 from-emerald-500/5";
      case "warning":
        return "border-amber-500/20 from-amber-500/5";
      case "error":
        return "border-rose-500/20 from-rose-500/5";
      default:
        return "border-sky-500/20 from-sky-500/5";
    }
  };

  if (loading) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="flex flex-col items-center gap-4"
        >
          <Bell className="h-12 w-12 text-[#B2A4FF] opacity-20" />
          <p className="text-white/20 font-black uppercase tracking-widest text-xs">
            Synchronizing Feed...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="p-4 sm:p-8 w-full max-w-6xl mx-auto space-y-8 min-h-screen">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-white text-3xl font-black tracking-tight leading-none">
              Notifications
            </h1>
            <div className="flex items-center gap-3">
              <div className="h-[1px] w-12 bg-gradient-to-r from-[#B2A4FF] to-transparent" />
              <p className="text-white/40 text-[10px] uppercase font-bold tracking-[0.2em]">
                System Logs & Alerts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="premium"
              size="sm"
              disabled={items.length === 0}
              onClick={handleMarkAllRead}
              className="text-[10px] h-9"
            >
              Mark all as read
            </Button>
          </div>
        </div>

        {/* Notifications List Content */}
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {items.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-24 bg-[#1a1b21]/20 rounded-[32px] border border-white/5 border-dashed"
              >
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                  <Bell className="text-white/10" size={32} />
                </div>
                <p className="text-white/20 font-bold uppercase tracking-widest text-xs">
                  All caught up!
                </p>
              </motion.div>
            ) : (
              paginatedItems.map((n, idx) => (
                <motion.div
                  key={n._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`group relative overflow-hidden bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 transition-all hover:border-white/10 shadow-xl ${
                    n.seen ? "opacity-60" : ""
                  }`}
                >
                  {/* Item Gradient Glow */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${getTypeStyles(n.type)} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                  />

                  <div className="relative p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
                      <div className="flex items-center sm:items-start gap-5 flex-1 min-w-0">
                        <div
                          className={`shrink-0 w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center shadow-inner transition-transform group-hover:scale-110 duration-300`}
                        >
                          {getIcon(n.type)}
                        </div>

                        <div className="min-w-0 text-center sm:text-left">
                          <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                            <p className="text-white font-black text-sm uppercase tracking-wider">
                              {n.type}
                            </p>
                            {!n.seen && (
                              <div className="w-1.5 h-1.5 rounded-full bg-[#B2A4FF] animate-pulse" />
                            )}
                          </div>

                          {n.message?.length > 120 ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <p className="text-sm text-white/70 line-clamp-2 cursor-help font-medium leading-relaxed">
                                  {n.message}
                                </p>
                              </TooltipTrigger>
                              <TooltipContent
                                side="bottom"
                                className="bg-[#1a1b21] text-white border border-white/10 rounded-2xl shadow-2xl p-4 w-72 sm:w-[400px] backdrop-blur-xl"
                              >
                                <p className="text-xs leading-relaxed opacity-80 whitespace-pre-wrap font-medium">
                                  {n.message}
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <p className="text-sm text-white/70 font-medium leading-relaxed">
                              {n.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col items-center sm:items-end gap-3 shrink-0">
                        <div className="px-3 py-1 rounded-full bg-white/5 border border-white/5">
                          <span className="text-[10px] text-white/40 font-bold uppercase whitespace-nowrap tracking-wide">
                            {formatTimestamp(n.createdAt)}
                          </span>
                        </div>
                        <Button
                          variant="premium"
                          size="sm"
                          className="h-8 px-4 text-[10px] uppercase font-black tracking-widest rounded-lg"
                          onClick={() => markRead(n._id)}
                        >
                          Clear
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Pagination Section */}
        {items.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-8 border-t border-white/5"
          >
            <div className="flex items-center gap-4 bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
              <span className="text-[10px] text-white/40 font-black uppercase tracking-widest">
                Show Rows
              </span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setPage(1);
                }}
                className="bg-transparent text-white text-xs font-black focus:outline-none cursor-pointer"
              >
                {[5, 10, 20].map((x) => (
                  <option key={x} value={x} className="bg-[#1a1b21]">
                    {x}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-6">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-20 transition-all active:scale-95"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="flex items-center gap-2">
                <span className="text-white text-xs font-black">{page}</span>
                <span className="text-white/20 text-[10px] font-bold uppercase tracking-tighter">
                  of
                </span>
                <span className="text-white/40 text-xs font-black">
                  {totalPages}
                </span>
              </div>

              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-20 transition-all active:scale-95"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </TooltipProvider>
  );
}
