import { useState, useEffect } from "react";
import { CheckCircle2, AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { clearError, clearSuccessMessage } from "../store/slices/authSlice";
import { changePassword } from "../store/slices/authThunks";
import { Label } from "./ui/label1";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { ShieldCheck, Lock, ShieldAlert } from "lucide-react";

import Modal from "./ui/Modal";
import { motion, AnimatePresence } from "framer-motion";

interface ChangePasswordProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChangePassword({ open, onOpenChange }: ChangePasswordProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [localError, setLocalError] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useAppDispatch();
  const { successMessage, error: reduxError } = useAppSelector(
    (state) => state.auth,
  );

  // Extract error message properly
  const getErrorMessage = (err: any): string => {
    if (typeof err === "string") return err;
    if (err?.message) return err.message;
    if (err?.payload) return err.payload;
    return "Something went wrong";
  };

  const handleSubmit = async () => {
    // e.preventDefault();
    setLocalError("");
    setLoading(true);

    try {
      if (!currentPassword || !newPassword || !confirmPassword) {
        throw new Error("All fields are required");
      }

      if (newPassword.length < 8) {
        throw new Error("New password must be at least 8 characters");
      }

      const passwordPattern = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/;

      if (!passwordPattern.test(newPassword)) {
        throw new Error(
          "Password must include at least one uppercase letter and one special character",
        );
      }

      if (newPassword !== confirmPassword) {
        throw new Error("New passwords do not match");
      }

      const result = await dispatch(
        changePassword({
          oldPassword: currentPassword,
          newPassword,
        }),
      );

      // Check if rejected
      if (result.type === changePassword.rejected.type) {
        const errorMsg = getErrorMessage(result.payload);
        setLocalError(errorMsg);
        toast.error(errorMsg);
        return;
      }

      // Success
      setShowSuccess(true);
      toast.success("Password changed successfully✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (err: any) {
      const errorMsg = getErrorMessage(err);
      console.error("Error:", err);
      setLocalError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setLocalError("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setShowSuccess(false);
    dispatch(clearError());
    dispatch(clearSuccessMessage());
    onOpenChange(false);
  };

  // Handle Redux errors
  useEffect(() => {
    if (reduxError && !localError) {
      setLocalError(reduxError);
    }
  }, [reduxError]);

  if (!open) return null;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#B2A4FF]/10 flex items-center justify-center text-[#B2A4FF]">
            <ShieldCheck size={18} />
          </div>
          <span className="font-black uppercase tracking-tight">
            Security Protocol
          </span>
        </div>
      }
      description={
        <span className="text-[#555] text-[10px] font-bold uppercase tracking-widest pl-1">
          Credential Rotation Terminal
        </span>
      }
    >
      <div className="relative space-y-5 p-1 overflow-hidden">
        {/* 🌌 Ambient Background Glows */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#B2A4FF]/10 blur-[60px] rounded-full pointer-events-none -z-10" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-[#BAB3E7]/5 blur-[60px] rounded-full pointer-events-none -z-10" />

        <div className="space-y-4 pt-2">
          {/* Current Password */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black text-[#555] uppercase tracking-[0.2em] pl-1">
              Authenticated Key (Old)
            </Label>
            <div className="relative group">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#555] group-focus-within:text-[#B2A4FF] transition-colors">
                <Lock size={14} />
              </div>
              <Input
                id="currentPassword"
                type={showCurrentPassword ? "text" : "password"}
                placeholder="CURRENT SECRET"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="pl-10 pr-10 bg-black/20 border-white/10 text-white rounded-xl h-12 focus:border-[#B2A4FF]/50 transition-all font-mono text-sm placeholder:text-white/10 placeholder:font-sans placeholder:tracking-normal"
                disabled={loading}
                autoComplete="current-password"
                onKeyDown={(e) => {
                  if (e.key === " ") e.preventDefault();
                }}
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-white/20 hover:text-white transition-colors"
                disabled={loading}
              >
                {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/5 to-transparent my-2" />

          {/* New Password */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black text-[#555] uppercase tracking-[0.2em] pl-1">
              New Neural Key
            </Label>
            <div className="relative group">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#555] group-focus-within:text-[#BAB3E7] transition-colors">
                <ShieldCheck size={14} />
              </div>
              <Input
                id="newPassword"
                type={showNewPassword ? "text" : "password"}
                placeholder="NEW SECRET"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="pl-10 pr-10 bg-black/20 border-white/10 text-white rounded-xl h-12 focus:border-[#BAB3E7]/50 transition-all font-mono text-sm placeholder:text-white/10 placeholder:font-sans placeholder:tracking-normal"
                disabled={loading}
                autoComplete="new-password"
                onKeyDown={(e) => {
                  if (e.key === " ") e.preventDefault();
                }}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-white/20 hover:text-white transition-colors"
                disabled={loading}
              >
                {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black text-[#555] uppercase tracking-[0.2em] pl-1">
              Validate Neural Key
            </Label>
            <div className="relative group">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#555] group-focus-within:text-[#BAB3E7] transition-colors">
                <CheckCircle2 size={14} />
              </div>
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="RE-ENTER SECRET"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pl-10 pr-10 bg-black/20 border-white/10 text-white rounded-xl h-12 focus:border-[#BAB3E7]/50 transition-all font-mono text-sm placeholder:text-white/10 placeholder:font-sans placeholder:tracking-normal"
                disabled={loading}
                autoComplete="new-password"
                onKeyDown={(e) => {
                  if (e.key === " ") e.preventDefault();
                }}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-white/20 hover:text-white transition-colors"
                disabled={loading}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {localError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex items-center gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] font-bold uppercase tracking-tight">
                <ShieldAlert size={16} />
                {localError}
              </div>
            </motion.div>
          )}

          {showSuccess && successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex items-center gap-3 p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-[11px] font-bold uppercase tracking-tight">
                <CheckCircle2 size={16} />
                {successMessage}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            translate="no"
            onClick={handleSubmit}
            variant="premium"
            className="flex-1 h-12 rounded-xl text-xs font-black uppercase tracking-widest"
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Authorize Rotation"
            )}
          </Button>

          <Button
            type="button"
            translate="no"
            variant="outline"
            onClick={handleClose}
            className="flex-1 h-12 rounded-xl border-white/10 hover:bg-white/5 text-white bg-transparent text-xs font-black uppercase tracking-widest"
            disabled={loading}
          >
            Terminate
          </Button>
        </div>
      </div>
    </Modal>
  );
}
