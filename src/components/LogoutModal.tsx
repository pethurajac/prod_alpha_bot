import { Power, LogOut, Terminal, ShieldX } from "lucide-react";
import React from "react";
import { useAppDispatch } from "../store/hooks";
import { logOut } from "../store/slices/authSlice";
import Modal from "./ui/Modal";
import { Button } from "./ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface LogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogoutSuccess?: () => void;
}

const LogoutModal: React.FC<LogoutModalProps> = ({ isOpen, onClose }) => {
  const dispatch = useAppDispatch();

  const handleLogout = () => {
    dispatch(logOut());
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500">
            <ShieldX size={18} />
          </div>
          <span className="font-black uppercase tracking-tight text-white">
            Session Termination
          </span>
        </div>
      }
      description={
        <span className="text-[#555] text-[10px] font-bold uppercase tracking-widest pl-1">
          Neural Link De-synchronization
        </span>
      }
      maxWidth="max-w-sm"
    >
      <div className="relative space-y-6 pt-2 overflow-hidden">
        {/* 🌌 Ambient Background Glows */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-red-500/5 blur-[60px] rounded-full pointer-events-none -z-10" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-[#B2A4FF]/5 blur-[60px] rounded-full pointer-events-none -z-10" />

        {/* Visual Indicator */}
        <div className="relative flex justify-center py-4">
          <div className="absolute inset-0 bg-red-500/10 blur-[80px] rounded-full scale-75 animate-pulse" />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative group"
          >
            <div className="absolute -inset-6 bg-gradient-to-tr from-red-500/20 to-transparent blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="bg-black/40 border border-white/5 p-6 rounded-[32px] backdrop-blur-xl relative transform transition-all duration-500 group-hover:rotate-12 group-hover:scale-110 group-hover:border-red-500/30">
              <LogOut className="w-12 h-12 text-red-500/80 group-hover:text-red-500" />
            </div>
          </motion.div>
        </div>

        {/* Message Body */}
        <div className="text-center space-y-3 px-4 relative z-10">
          <div className="flex items-center justify-center gap-2">
            <Terminal className="w-3 h-3 text-red-500/40" />
            <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">
              Protocol: System_Offline
            </span>
          </div>
          <p className="text-white/60 text-[13px] font-bold leading-relaxed uppercase tracking-tight">
            Initiate connection termination? All active cryptographic tunnels
            will be <span className="text-red-400">severed</span> immediately.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-3 pt-2 relative z-10">
          <Button
            onClick={handleLogout}
            variant="destructive"
            className="h-14 rounded-2xl bg-red-500/10 hover:bg-red-500 border border-red-500/20 text-red-400 hover:text-white font-black uppercase tracking-widest text-xs transition-all active:scale-[0.98] flex items-center justify-center gap-2 group"
          >
            <Power className="w-4 h-4 group-hover:rotate-90 transition-transform" />
            Confirm De-sync
          </Button>

          <Button
            onClick={onClose}
            variant="outline"
            className="h-12 rounded-2xl border-white/5 text-[#555] hover:text-white hover:bg-white/5 font-black uppercase tracking-widest text-[10px] transition-all bg-transparent"
          >
            Maintain
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default LogoutModal;
