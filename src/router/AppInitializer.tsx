import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ShieldCheck, Terminal, Zap } from "lucide-react";
import { useAppDispatch } from "../store/hooks";
import { useEffect, useState } from "react";
import { checkUser, getProfile, loadAuthFromStorage } from "../store/slices/authSlice";
import logo from "../../Public/Images/logo.png";
export const AppInitializer = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useAppDispatch();
  const [rehydrated, setRehydrated] = useState(false);

  useEffect(() => {
    const initApp = async () => {
      // 1. Load from storage
      dispatch(loadAuthFromStorage());

      // 2. Validate with server immediately (Performance Optimization)
      try {
        await dispatch(checkUser()).unwrap();
        await dispatch(getProfile()).unwrap();
      } catch (error) {
        console.warn("Session check failed, user might need to login again");
      } finally {
        // Add a tiny delay for visual smoothness of the loader
        setTimeout(() => setRehydrated(true), 800);
      }
    };

    initApp();
  }, [dispatch]);

  if (!rehydrated) {
    return (
      <div className="fixed inset-0 bg-[#0a0a0c] flex items-center justify-center z-[9999] overflow-hidden">
        {/* 🌌 Deep Ambient Atmosphere */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#B2A4FF]/5 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-[#BAB3E7]/5 blur-[80px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[#B2A4FF]/3 blur-[100px] rounded-full" />

        <div className="relative flex flex-col items-center gap-8">
          {/* 💎 Central Core Hub */}
          <div className="relative">
            {/* Pulsing Outer Ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="w-32 h-32 rounded-full border-2 border-dashed border-[#B2A4FF]/20"
            />

            {/* Spinning Indicator */}
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border-t-2 border-b-2 border-l-2 border-transparent border-t-[#B2A4FF] border-b-[#BAB3E7] p-2"
            />

            {/* Central Icon Terminal */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="   flex items-center justify-center shadow-2xl relative group overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-[#B2A4FF]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                 <img src={logo} alt="" className="w-20 h-20 animate-pulse" />
              </motion.div>
            </div>
          </div>

          {/* 📝 Institutional Status Feed */}
          <div className="flex flex-col items-center gap-2 text-center max-w-[280px]">
            <div className="flex items-center gap-2 text-[#B2A4FF]/80">
              <Zap className="w-3 h-3 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">
                System_Initialization
              </span>
            </div>

            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-white text-lg font-black tracking-tight uppercase"
            >
              Alpha Bot <span className="text-[#B2A4FF]">Nodes</span>
            </motion.h2>

            <div className="flex items-center gap-3 w-full">
              <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-white/10" />
              <p className="text-[#555] text-[9px] font-bold uppercase tracking-[0.2em] whitespace-nowrap">
                Synchronizing Secure Core
              </p>
              <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-white/10" />
            </div>

            {/* Subtle Progress Trace */}
            <div className="w-48 h-[2px] bg-white/5 rounded-full mt-4 overflow-hidden relative">
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#B2A4FF]/50 to-transparent shadow-[0_0_10px_#B2A4FF]"
              />
            </div>
          </div>
        </div>

        {/* Floating Technical Specs (Decorative) */}
        <div className="absolute bottom-10 left-10 flex flex-col gap-1 opacity-20">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3 h-3 text-[#B2A4FF]" />
            <span className="text-[8px] font-mono text-white tracking-widest uppercase">
              Protocol_v2.4.0
            </span>
          </div>
          <span className="text-[8px] font-mono text-white tracking-widest uppercase">
            Encryption_State: Active
          </span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
