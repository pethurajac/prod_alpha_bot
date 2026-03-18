import {
  Activity,
  ArrowLeftRight,
  Bot,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  Users,
  Verified,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "../../../src/store/hooks";
import profile from "../../../Public/Images/Profile.png";
import { RootState } from "../../store";
import {
  setView2FA,
  setViewEmailVerification,
  setViewingOwnProfile,
} from "../../store/slices/authSlice";
import {
  addNotification,
  fetchNotifications,
  markAllNotificationsRead,
  updateNotificationCount,
} from "../../store/slices/notificationSlice";
import { notificationSocket } from "../../utils/notificationSocket";
import { ChangePassword } from "../ChangePassword";
import { EmailVerifyModal } from "../EmailVerifyModal";
import LogoutModal from "../LogoutModal";
import { TwoFactorVerifyModal } from "../TwoFactorVerifyModal";
import { ViewInformation } from "../ViewInformation";
import { Avatar, AvatarFallback } from "./avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./tooltip";
import { Bell } from "../../../Public/svg";
import logo from "../../../Public/Images/logo.png";
const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { userAllTypes } = useAppSelector((state) => state.auth);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { view2FA, viewEmailVerification, viewingOwnProfile } = useAppSelector(
    (state: RootState) => state.auth,
  );
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [showLogout, setShowLogout] = useState(false);
  const [showNotificationDropdown, setShowNotificationDropdown] =
    useState(false);

  const [_activeType, setActiveType] = useState<
    "centralized" | "decentralized"
  >("centralized");

  const handleTypeSwitch = (type: "centralized" | "decentralized") => {
    setActiveType(type);
  };

  const notificationRef = useRef<HTMLDivElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const handleNotificationClick = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };
  const handleMarkAllRead = async () => {
    try {
      // Mark all notifications as read
      await dispatch(markAllNotificationsRead("mmbot")).unwrap();

      // Refresh notifications list after successful update
      dispatch(fetchNotifications("mmbot"));
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };
  // WebSocket setup
  useEffect(() => {
    const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "ws://localhost:5000";

    // Connect to WebSocket
    notificationSocket.connect(SOCKET_URL);

    // Listen for notifications - both success and error
    const handleNewNotification = (data: any) => {
      console.log("📬 Notification received via socket:", data);

      // ✅ Immediately fetch the full notification list from API
      // This ensures we get the latest count and all notifications
      dispatch(fetchNotifications("mmbot"));

      // Also add the notification to Redux store for immediate display
      const notification = {
        id: String(data.id || Date.now()),
        message: data.message || data.reason,
        seen: false,
        createdAt: data.createdAt || new Date().toISOString(),
        botType: data.botType || "mmbot",
        type: data.type || "info",
      };

      dispatch(addNotification(notification));
    };

    // Listen for notification count updates
    const handleCountUpdate = (data: any) => {
      console.log("🔢 Notification count update via socket:", data);
      if (typeof data.count === "number") {
        dispatch(updateNotificationCount(data.count));
      }
      // Also fetch full list to ensure sync
      dispatch(fetchNotifications("mmbot"));
    };

    notificationSocket.on("notification", handleNewNotification);
    notificationSocket.on("notificationCount", handleCountUpdate);

    // Initial fetch
    dispatch(fetchNotifications("mmbot"));

    // Cleanup
    return () => {
      notificationSocket.off("notification", handleNewNotification);
      notificationSocket.off("notificationCount", handleCountUpdate);
      notificationSocket.disconnect();
    };
  }, [dispatch]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setShowNotificationDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const handleResize = () => {
      if (!mq.matches) {
        setIsSidebarOpen(false);
      }
    };

    handleResize();
    mq.addEventListener("change", handleResize);
    return () => mq.removeEventListener("change", handleResize);
  }, []);

  useEffect(() => {
    const isAnySubItemActive = userMenuItems.some(
      (item) => location.pathname === item.path,
    );
    if (isAnySubItemActive) {
      setIsUserDropdownOpen(true);
    }
  }, [location.pathname]);

  const menuItems = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/bot-list", label: "Robot Deployment", icon: Bot },
    {
      path: "/bot-monitor",
      label: "Active Bots",
      icon: Activity,
      hasStatus: true,
    },
  ];

  const userMenuItems = [
    {
      path: "/user-log-management",
      label: "User-Log Management",
      icon: ClipboardList,
    },
    {
      path: "/user-background-settings",
      label: "Exchange List",
      icon: ArrowLeftRight,
    },
  ];

  const { list: notifications, loading: loadingNotifications } = useAppSelector(
    (state) => state.notifications,
  );

  return (
    <div className="min-h-screen flex bg-[#0c0c0e] text-foreground font-sans">
      <TooltipProvider delayDuration={200}>
        {/* 🖥️ Desktop Sidebar */}
        <motion.aside
          initial={false}
          animate={{
            width: isSidebarOpen ? 300 : 80,
            transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
          }}
          className="hidden md:flex fixed left-0 top-0 h-full z-40 flex-col bg-[#0c0c0e] border-r border-white/[0.03] shadow-[4px_0_24px_rgba(0,0,0,0.5)]"
        >
          {/* Sidebar Header */}
          <div
            className={`flex items-center ${isSidebarOpen ? "justify-between" : "justify-center"} px-6 py-6 transition-all duration-300`}
          >
            <div className="flex items-center gap-3 shrink-0">
              <motion.div layout className="">
                <img src={logo} alt="" className="w-8 h-8" />
              </motion.div>
              <AnimatePresence mode="wait">
                {isSidebarOpen && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col"
                  >
                    <h2 className="text-white font-black text-[15px] tracking-tight leading-none uppercase">
                      Alpha Bot
                    </h2>
                    <p className="text-[#B2A4FF]/60 text-[9px] mt-1 font-bold uppercase tracking-[0.2em]">
                      AI Trading Hub
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {isSidebarOpen && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 bg-white/5 text-white/40 hover:text-white rounded-xl border border-white/5 transition-all hover:bg-white/10 cursor-pointer"
              >
                <ChevronLeft size={16} />
              </motion.button>
            )}
          </div>

          {/* User Welcome Section */}
          <div
            className={`px-6 ${isSidebarOpen ? "mb-8" : "mb-0"} overflow-hidden`}
          >
            <AnimatePresence mode="wait">
              {isSidebarOpen ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ delay: 0.1 }}
                >
                  <h1 className="text-white text-md font-black leading-tight tracking-tight">
                    <div className="flex items-center gap-3">
                      Welcome{" "}
                      <div className="h-[1px] w-12 bg-gradient-to-r from-[#B2A4FF] to-transparent -ml-1 mt-1" />
                    </div>
                    {/* <br /> */}
                    <span className="text-[#B2A4FF] text-2xl">
                      {user?.name?.split(" ")[0]}
                    </span>
                  </h1>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="flex h-1.5 w-1.5 rounded-full bg-[#10b981] animate-pulse" />
                    <p className="text-[#555] text-[10px] font-bold uppercase tracking-widest">
                      Session Active
                    </p>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 space-y-1 overflow-y-auto scrollbar-none py-2">
            {menuItems.map(({ path, label, icon: Icon, hasStatus }) => {
              const isActive = location.pathname === path;
              const item = (
                <motion.button
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    navigate(path);
                    if (!isSidebarOpen) setIsSidebarOpen(true);
                  }}
                  className={`w-full group relative flex items-center ${
                    isSidebarOpen ? "gap-4 px-4" : "justify-center"
                  } py-3.5 rounded-2xl transition-all duration-300 overflow-hidden ${
                    isActive
                      ? "bg-[#1a1b21] text-white shadow-[0_8px_20px_rgba(0,0,0,0.3)] border border-white/5"
                      : "text-white/40 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon
                    className={`h-[20px] w-[20px] transition-all duration-500 ${
                      isActive
                        ? "text-[#B2A4FF] scale-110"
                        : "group-hover:scale-110"
                    }`}
                  />
                  {isSidebarOpen && (
                    <motion.div
                      layout
                      className="flex items-center justify-between flex-1"
                    >
                      <span className="text-[14px] font-bold tracking-tight">
                        {label}
                      </span>
                      {hasStatus && (
                        <div className="w-2 h-2 rounded-full bg-[#10b981] shadow-[0_0_10px_#10b981] animate-pulse" />
                      )}
                    </motion.div>
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute right-0 top-1/2 -translate-y-1/2 w-[3px] h-8 bg-[#B2A4FF] rounded-l-full shadow-[0_0_15px_rgba(178,164,255,0.8)]"
                    />
                  )}
                </motion.button>
              );
              return !isSidebarOpen ? (
                <Tooltip key={path}>
                  <TooltipTrigger asChild>{item}</TooltipTrigger>
                  <TooltipContent
                    side="right"
                    className="bg-[#1a1b21] border-white/10 text-white font-bold text-xs px-3 py-2 rounded-xl"
                  >
                    <p>{label}</p>
                  </TooltipContent>
                </Tooltip>
              ) : (
                <div key={path}>{item}</div>
              );
            })}

            {/* User Collapsible Menu */}
            {(() => {
              const isAnySubItemActive = userMenuItems.some(
                (item) => location.pathname === item.path,
              );
              return (
                <div className="relative">
                  <motion.button
                    whileHover={{ x: 4 }}
                    onClick={() => {
                      if (!isSidebarOpen) {
                        setIsSidebarOpen(true);
                        setIsUserDropdownOpen(true);
                      } else {
                        setIsUserDropdownOpen(!isUserDropdownOpen);
                      }
                    }}
                    className={`w-full group flex items-center ${
                      isSidebarOpen ? "gap-4 px-4 pr-3" : "justify-center"
                    } py-3.5 rounded-2xl transition-all duration-300 ${
                      isAnySubItemActive && !isUserDropdownOpen
                        ? "bg-[#1a1b21]/60 text-white shadow-lg border border-white/5"
                        : "text-white/40 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <User
                      className={`h-[20px] w-[20px] transition-all duration-500 ${
                        isAnySubItemActive ? "text-[#B2A4FF]" : ""
                      }`}
                    />
                    {isSidebarOpen && (
                      <>
                        <span className="text-[14px] font-bold tracking-tight flex-1 text-left">
                          User Settings
                        </span>
                        <ChevronDown
                          size={14}
                          className={`transition-transform duration-500 text-white/20 ${
                            isUserDropdownOpen
                              ? "rotate-180 text-[#B2A4FF]"
                              : ""
                          }`}
                        />
                      </>
                    )}
                  </motion.button>

                  <AnimatePresence>
                    {isUserDropdownOpen && isSidebarOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden mt-1 ml-4 space-y-1 border-l border-white/5 pl-4"
                      >
                        {userMenuItems.map(({ path, label, icon: Icon }) => {
                          const isActive = location.pathname === path;
                          return (
                            <button
                              key={path}
                              onClick={() => navigate(path)}
                              className={`w-full group relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                                isActive
                                  ? "bg-[#1a1b21]/80 text-white shadow-md font-bold"
                                  : "text-[#555] hover:text-white hover:bg-white/5"
                              }`}
                            >
                              <Icon
                                size={16}
                                className={`transition-colors ${isActive ? "text-[#B2A4FF]" : "group-hover:text-white"}`}
                              />
                              <span className="text-[13px] font-medium tracking-tight">
                                {label}
                              </span>
                              {isActive && (
                                <motion.div
                                  layoutId="activeIndicatorSub"
                                  className="absolute right-0 top-1/2 -translate-y-1/2 w-[2px] h-6 bg-[#B2A4FF] rounded-l-full shadow-[0_0_8px_#B2A4FF]"
                                />
                              )}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })()}
          </nav>

          {/* Profile Card */}
          <div
            className={`mt-auto ${isSidebarOpen ? "px-4 pb-8 h-24" : "px-0 pb-6 h-auto"} flex items-center justify-center`}
          >
            <motion.div
              layout
              className={`w-full ${
                isSidebarOpen
                  ? "bg-[#1a1b21]/80 backdrop-blur-xl p-3.5 border border-white/5"
                  : "bg-transparent p-0"
              } rounded-[20px] flex items-center transition-all duration-300 group cursor-pointer overflow-hidden`}
              onClick={() => {
                setOpen(true);
                if (!isSidebarOpen) setIsSidebarOpen(true);
              }}
            >
              <div className="relative shrink-0">
                <Avatar
                  className={`transition-all duration-300 ${isSidebarOpen ? "h-11 w-11" : "h-10 w-10"} rounded-2xl border-2 border-white/5 group-hover:border-[#B2A4FF]/30`}
                >
                  <img src={profile} alt="Profile" className="object-cover" />
                  <AvatarFallback className="bg-[#B2A4FF] text-black font-black">
                    {user?.name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#10b981] rounded-full border-2 border-[#1a1b21]" />
              </div>
              <AnimatePresence>
                {isSidebarOpen && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="ml-3 flex-1 min-w-0"
                  >
                    <p className="text-white text-[14px] font-black truncate leading-tight tracking-tight">
                      {user?.name}
                    </p>
                    <p className="text-[#555] text-[10px] font-bold truncate mt-0.5 uppercase tracking-tighter">
                      Manager Access
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </motion.aside>

        {/* 📱 Mobile Sidebar */}
        <AnimatePresence>
          {isMobileSidebarOpen && (
            <>
              {/* Overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] md:hidden"
                onClick={() => setIsMobileSidebarOpen(false)}
              />

              {/* Sidebar Panel */}
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 left-0 z-[70] w-[300px] bg-[#0c0c0e]/95 backdrop-blur-2xl flex md:hidden flex-col border-r border-white/10 shadow-[20px_0_50px_rgba(0,0,0,0.8)]"
              >
                <div className="flex items-center justify-between p-8 border-b border-white/5">
                  <div className="flex items-center gap-4">
                    <img src={logo} alt="" className="w-6 h-6" />
                    <div>
                      <h2 className="text-white font-black text-lg tracking-tight uppercase">
                        Alpha Bot
                      </h2>
                      <p className="text-[#B2A4FF] text-[10px] font-bold uppercase tracking-widest">
                        Mobile Link
                      </p>
                    </div>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    className="p-3 text-white/40 bg-white/5 rounded-2xl border border-white/5"
                    onClick={() => setIsMobileSidebarOpen(false)}
                  >
                    <X className="h-5 w-5" />
                  </motion.button>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-8 overflow-y-auto">
                  {menuItems.map(
                    ({ path, label, icon: Icon, hasStatus }, idx) => {
                      const isActive = location.pathname === path;
                      return (
                        <motion.button
                          key={path}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 + idx * 0.05 }}
                          onClick={() => {
                            navigate(path);
                            setIsMobileSidebarOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-6 py-5 rounded-[20px] transition-all ${
                            isActive
                              ? "bg-[#1a1b21] text-white shadow-xl border border-[#B2A4FF]/20"
                              : "text-white/40 hover:bg-white/5"
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <Icon
                              className={`h-[22px] w-[22px] ${isActive ? "text-[#B2A4FF]" : ""}`}
                            />
                            <span className="text-[15px] font-black tracking-tight">
                              {label}
                            </span>
                          </div>
                          {hasStatus && (
                            <div className="w-2.5 h-2.5 rounded-full bg-[#10b981] shadow-[0_0_10px_#10b981]" />
                          )}
                        </motion.button>
                      );
                    },
                  )}

                  <div className="h-[1px] bg-white/5 my-6 mx-4" />

                  {userMenuItems.map(({ path, label, icon: Icon }, idx) => {
                    const isActive = location.pathname === path;
                    return (
                      <motion.button
                        key={path}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + idx * 0.05 }}
                        onClick={() => {
                          navigate(path);
                          setIsMobileSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-4 px-6 py-5 rounded-[20px] ${
                          isActive
                            ? "bg-[#1a1b21]/60 text-white"
                            : "text-white/20"
                        }`}
                      >
                        <Icon
                          size={20}
                          className={isActive ? "text-[#B2A4FF]" : ""}
                        />
                        <span className="text-[14px] font-bold">{label}</span>
                      </motion.button>
                    );
                  })}
                </nav>

                <div className="p-8 mt-auto border-t border-white/5">
                  <div className="flex items-center gap-4 bg-white/5 p-4 rounded-3xl">
                    <Avatar className="h-12 w-12 rounded-2xl">
                      <img src={profile} />
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-black truncate">
                        {user?.name}
                      </p>
                      <p className="text-white/30 text-[10px] font-bold uppercase">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </TooltipProvider>

      <main
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 overflow-hidden ${
          isSidebarOpen ? "md:ml-[300px]" : "md:ml-20"
        }`}
      >
        <header
          className={`h-20 px-6 flex items-center justify-between bg-[#0c0c0e]/80 backdrop-blur-md sticky top-0 z-30 border-b border-white/[0.03] transition-all duration-300`}
        >
          <div className="flex items-center gap-5">
            <button
              onClick={() => {
                if (window.innerWidth < 768) {
                  setIsMobileSidebarOpen(true);
                } else {
                  setIsSidebarOpen(!isSidebarOpen);
                }
              }}
              className="md:hidden p-2 text-white/70 hover:text-white bg-white/5 rounded-xl border border-white/5 transition-colors"
            >
              <Menu size={18} />
            </button>

            {!isSidebarOpen && (
              <div className="flex justify-center mb-4">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="p-1.5 bg-[#1a1b1e] text-[#555] hover:text-white rounded-lg transition-colors text-xs mt-5"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}

            <h1 className="text-white text-xl font-semibold tracking-tight">
              {menuItems.find((item) => item.path === location.pathname)
                ?.label ||
                userMenuItems.find((item) => item.path === location.pathname)
                  ?.label ||
                "Dashboard"}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() =>
                  setShowNotificationDropdown(!showNotificationDropdown)
                }
                className="w-11 h-11 flex items-center justify-center rounded-[12px] bg-[#1a1b21]/60 backdrop-blur-md hover:bg-[#1a1b21]/80 text-white/50 hover:text-white transition-all relative border border-white/[0.05] shadow-xl group"
              >
                {/* Subtle Top Glow */}
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                <Bell w={24} h={24} />
                {notifications?.notificationCount > 0 && (
                  <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-[#B2A4FF] text-[#0c0c0e] text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-[#0c0c0e]">
                    {notifications?.notificationCount}
                  </span>
                )}
              </button>

              {showNotificationDropdown && (
                <div className="absolute right-0 mt-3 w-72 bg-[#1a1b21] border border-white/10 rounded-2xl shadow-2xl p-4 z-50">
                  <div className="pb-3 border-b border-white/5 flex justify-between items-center px-1">
                    <p className="text-sm font-semibold text-white">
                      Notifications
                    </p>
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[10px] text-[#B2A4FF] hover:underline uppercase tracking-wider font-bold"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto mt-3 space-y-2 pr-1 custom-scrollbar">
                    {notifications?.result?.length === 0 ? (
                      <p className="text-xs text-[#555] py-6 text-center">
                        No new updates
                      </p>
                    ) : (
                      notifications?.result?.slice(0, 5).map((n) => (
                        <div
                          key={n.id}
                          className="p-3 rounded-xl hover:bg-white/5 transition-colors group cursor-pointer border border-transparent hover:border-white/5"
                        >
                          <p className="text-[12px] text-white/90 group-hover:text-white leading-snug line-clamp-2">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-[#555] mt-1.5 uppercase font-medium tracking-tight">
                            Just now
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                  <button
                    onClick={() => navigate("/notifications")}
                    className="w-full mt-3 py-2.5 bg-[#B2A4FF] hover:bg-[#a08fff] text-black text-[12px] font-bold rounded-xl transition-all"
                  >
                    View All
                  </button>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-3.5 bg-[#1a1b21]/60 backdrop-blur-md hover:bg-[#1a1b21]/80 p-2 pl-2 pr-4 rounded-[14px] transition-all border border-white/[0.05] group shadow-xl relative overflow-hidden"
              >
                {/* Subtle Top Glow */}
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                <Avatar className="h-10 w-10 rounded-[10px] border border-white/5 shadow-lg">
                  <img
                    src={profile}
                    alt="Profile"
                    className="rounded-[10px] object-cover"
                  />
                  <AvatarFallback className="bg-[#B2A4FF] text-black">
                    {user?.name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:block text-left">
                  <p className="text-white text-[14px] font-bold leading-none truncate w-24 tracking-tight">
                    {user?.name}
                  </p>
                  <p className="text-[#666] text-[11px] mt-1 truncate w-24 font-medium">
                    {user?.email}
                  </p>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#555] transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                />
              </button>

              {open && (
                <div className="absolute right-0 mt-3 w-64 bg-[#1a1b21] border border-white/10 rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95">
                  <div className="flex items-center space-x-3 pb-4 border-b border-white/5">
                    <img
                      src={profile}
                      className="w-12 h-12 rounded-[14px] border border-white/10"
                      alt="Avatar"
                    />
                    <div>
                      <p className="text-[14px] font-bold text-white">
                        {user?.name}
                      </p>
                      <p className="text-[11px] text-[#555] tracking-tight">
                        {user?.email}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1">
                    {[
                      {
                        icon: Verified,
                        label: "2FA Verification",
                        action: () => dispatch(setView2FA(true)),
                      },
                      {
                        icon: Verified,
                        label: "Email Verification",
                        action: () => dispatch(setViewEmailVerification(true)),
                      },
                      {
                        icon: User,
                        label: "View Profile",
                        action: () => dispatch(setViewingOwnProfile(true)),
                      },
                      {
                        icon: Users,
                        label: "Change Password",
                        action: () => setShowChangePassword(true),
                      },
                    ].map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setOpen(false);
                          item.action();
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-[13px] text-white/80 hover:text-white hover:bg-white/5 rounded-xl transition-all"
                      >
                        <item.icon size={16} className="text-[#B2A4FF]/70" />{" "}
                        {item.label}
                      </button>
                    ))}
                    <button
                      onClick={() => {
                        setOpen(false);
                        setShowLogout(true);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-[13px] text-red-400 hover:bg-red-500/10 rounded-xl transition-all mt-1"
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-4 sm:p-8 pt-6">
          <div className="max-w-[1600px] mx-auto">
            <Outlet />
          </div>
        </div>
      </main>

      {/* Modals */}
      <TwoFactorVerifyModal
        open={view2FA}
        onClose={() => dispatch(setView2FA(false))}
      />
      <ViewInformation
        open={viewingOwnProfile}
        onOpenChange={(open) => dispatch(setViewingOwnProfile(open))}
      />
      <EmailVerifyModal
        open={viewEmailVerification}
        onOpenChange={(open) => dispatch(setViewEmailVerification(open))}
      />
      <ChangePassword
        open={showChangePassword}
        onOpenChange={setShowChangePassword}
      />
      <LogoutModal isOpen={showLogout} onClose={() => setShowLogout(false)} />
    </div>
  );
};

export default Layout;
