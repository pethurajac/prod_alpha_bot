"use client";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Label } from "./ui/label1";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import DataGrid from "./ui/DataGrid";
import { Edit, Trash2, X, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  getManageIP,
  sendTabStatusOtp,
  verifyEmailOtpApi,
} from "../store/slices/authSlice";
import {
  createExchange,
  deleteExchange,
  exchangeList,
  getAllUserApi,
  selectExchanges,
  updateExchange,
} from "../store/slices/botSlice";
import Modal from "./ui/Modal";

type Admin = {
  _id?: string;
  id?: number;
  account: string;
  identity: string;
  name: string;
  exchange?: string;
  api?: string;
  uid?: string;
  passphrase?: string;
  secret?: string;
  user_id?: string;
  status?: string;
  pair?: string | string[]; // Support both string and array
};

interface PairInfo {
  pair: string;
  exchange: string;
  displayText: string;
}

interface EditPopupProps {
  open: boolean;
  onClose: () => void;
  data: Admin | null;
  onSave?: () => Promise<void>;
}

// ---------- Edit Popup Component ----------
const EditPopup = ({ open, onClose, data, onSave }: EditPopupProps) => {
  const dispatch = useAppDispatch();

  const {
    user,
    loading: userLoading,
    isEmailOtpEnabled,
  } = useAppSelector((state) => state.auth);

  const isApproved = String(data?.status || "")
    .toLowerCase()
    .includes("approved");
  const isInvalidKey = String(data?.status || "")
    .toLowerCase()
    .includes("invalid_key");

  const [loading, setLoading] = useState(false);
  const [exchangeLists, setExchangeLists] = useState<string[]>([]);
  const [pairs, setPairs] = useState<string[]>([""]);
  const [initialForm, setInitialForm] = useState<any>(null);
  const [initialPairs, setInitialPairs] = useState<string[]>([]);
  const [editApi, setEditApi] = useState(false);
  const [editSecret, setEditSecret] = useState(false);

  // OTP Modal State for Edit
  const [editOtpModal, setEditOtpModal] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);

  // ✅ NEW: OTP Modal State for Add Pair
  const [addPairOtpModal, setAddPairOtpModal] = useState(false);
  const [addPairOtp, setAddPairOtp] = useState("");
  const [addPairOtpLoading, setAddPairOtpLoading] = useState(false);

  const [form, setForm] = useState({
    api: "",
    uid: "",
    passphrase: "",
    secret: "",
    exchange: "",
    id: "",
  });

  const isChanged = useMemo(() => {
    if (!initialForm) return false;

    const normalizePairs = (arr: string[]) =>
      arr.map((p: string) => p.trim().toUpperCase()).filter(Boolean);

    const currentPairs = normalizePairs(pairs);
    const startPairs = normalizePairs(initialPairs);

    const pairsChanged =
      currentPairs.length !== startPairs.length ||
      currentPairs.some((p: string, i: number) => p !== startPairs[i]);

    const formChanged =
      form.api !== initialForm.api ||
      form.secret !== initialForm.secret ||
      form.exchange !== initialForm.exchange ||
      form.uid !== initialForm.uid ||
      form.passphrase !== initialForm.passphrase;

    return formChanged || pairsChanged;
  }, [form, pairs, initialForm, initialPairs]);

  useEffect(() => {
    if (data && data._id) {
      const nextForm = {
        api: data.api || "",
        uid: data.uid || "",
        passphrase: data.passphrase || "",
        secret: data.secret || "",
        exchange: data.exchange || "",
        id: data._id,
      };
      setForm(nextForm);
      setInitialForm(nextForm);

      let existingPairs: string[] = [""];
      if (data.pair) {
        if (typeof data.pair === "string") {
          existingPairs = data.pair
            .split(",")
            .map((p: string) => p.trim().toUpperCase())
            .filter(Boolean);
        } else if (Array.isArray(data.pair)) {
          existingPairs = data.pair.map((p) => String(p).trim().toUpperCase());
        }
      }

      if (existingPairs.length === 0) existingPairs = [""];

      setPairs(existingPairs);
      setInitialPairs(existingPairs);
      setEditApi(false);
      setEditSecret(false);
    }
  }, [data]);

  // Load exchange list from user
  useEffect(() => {
    if (user?.cenexchange && Array.isArray(user.cenexchange)) {
      setExchangeLists(user.cenexchange);
    }
  }, [user]);

  // Input change
  const handleChange = useCallback((e: any) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }, []);

  // Select dropdown change
  const handleSelectChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      exchange: value,
    }));
  };

  const handlePairChange = (index: number, value: string) => {
    const formattedValue = value.toUpperCase().replace(/[^A-Z0-9/]/g, "");
    const newPairs = [...pairs];

    // ✅ Set new value
    newPairs[index] = formattedValue;

    // ✅ Remove empty and normalize
    const cleaned = newPairs
      .map((p: string) => p.trim().toUpperCase())
      .filter(Boolean);

    // ✅ Check duplicate
    const hasDuplicate = new Set(cleaned).size !== cleaned.length;

    if (hasDuplicate) {
      toast.error("Duplicate pair not allowed!");
      return; // ❌ stop update
    }

    setPairs(newPairs);
  };

  // ✅ NEW: Send OTP for Add Pair
  const sendOtpForAddPair = async () => {
    setAddPairOtpLoading(true);
    try {
      await dispatch(sendTabStatusOtp()).unwrap();
      toast.success("OTP sent to your email");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Failed to send OTP";
      toast.error(errorMessage);
      setAddPairOtpModal(false);
    } finally {
      setAddPairOtpLoading(false);
    }
  };

  // ✅ NEW: Verify OTP and Add Pair
  const verifyAddPairOtp = async () => {
    if (!addPairOtp || addPairOtp.length !== 6) {
      toast.error("Please enter a valid 6-digit email OTP");
      return;
    }

    setAddPairOtpLoading(true);
    try {
      await dispatch(
        verifyEmailOtpApi({ otp: addPairOtp, type: "enable" }),
      ).unwrap();

      toast.success("OTP verified!");

      // Add new pair
      setPairs([...pairs, ""]);

      // Close modal and reset
      setAddPairOtpModal(false);
      setAddPairOtp("");

      // ✅ Auto-scroll to the new input
      setTimeout(() => {
        const inputs = document.querySelectorAll(
          'input[placeholder="BTC/USDT"]',
        );
        if (inputs.length > 0) {
          const lastInput = inputs[inputs.length - 1];
          lastInput?.scrollIntoView({ behavior: "smooth", block: "center" });
          (lastInput as HTMLElement)?.focus();
        }
      }, 100);
    } catch (error: any) {
      toast.error(error?.message || "Invalid OTP");
    } finally {
      setAddPairOtpLoading(false);
    }
  };

  // ✅ UPDATED: Add new pair with OTP check
  const handleAddPair = async () => {
    // ✅ stop user from adding new row if last one is empty
    if (!pairs[pairs.length - 1].trim()) {
      toast.error("Please fill current pair first");
      return;
    }

    // ✅ Check if OTP is enabled
    if (isEmailOtpEnabled) {
      setAddPairOtpModal(true);
      await sendOtpForAddPair();
      return;
    }

    // Direct add without OTP
    setPairs([...pairs, ""]);

    // ✅ Auto-scroll to the new input
    setTimeout(() => {
      const inputs = document.querySelectorAll('input[placeholder="BTC/USDT"]');
      if (inputs.length > 0) {
        const lastInput = inputs[inputs.length - 1];
        lastInput?.scrollIntoView({ behavior: "smooth", block: "center" });
        (lastInput as HTMLElement)?.focus();
      }
    }, 100);
  };

  // Remove pair input
  const handleRemovePair = (index: number) => {
    if (pairs.length > 1) {
      const newPairs = pairs.filter((_, i) => i !== index);
      setPairs(newPairs);
    }
  };

  const hasDuplicatePairs = (pairList: string[]) => {
    const cleaned = pairList
      .map((p: string) => p.trim().toUpperCase())
      .filter(Boolean);
    return new Set(cleaned).size !== cleaned.length;
  };

  // ✅ Helper function to send OTP for edit action
  const sendOtpForEdit = async () => {
    setOtpLoading(true);
    try {
      await dispatch(sendTabStatusOtp()).unwrap();
      toast.success("OTP sent to your email");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Failed to send OTP";
      toast.error(errorMessage);
      setEditOtpModal(false);
    } finally {
      setOtpLoading(false);
    }
  };

  // ✅ Helper function to perform actual update with OTP
  const performUpdate = async (updatePayload: any) => {
    setLoading(true);

    // Show loading toast with info message
    const loadingToastId = toast.loading(
      "Validating API keys... This may take a moment as we verify your credentials with the exchange.",
      { duration: Infinity },
    );

    try {
      const result = await dispatch(updateExchange(updatePayload)).unwrap();

      // Dismiss loading toast
      toast.dismiss(loadingToastId);
      toast.success(result?.msg || "Account updated successfully!");

      // Call onSave to trigger parent component to refresh
      if (onSave) {
        console.log("Calling onSave to refresh data");
        await onSave();
      }

      // Close the modal
      onClose();
    } catch (err: any) {
      // Dismiss loading toast
      toast.dismiss(loadingToastId);
      toast.error(err || "Failed to update account");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtpAndUnlock = async () => {
    if (isEmailOtpEnabled && (!otp || otp.length !== 6)) {
      toast.error("Please enter a valid 6-digit email OTP");
      return;
    }

    setOtpLoading(true);
    try {
      await dispatch(verifyEmailOtpApi({ otp: otp, type: "enable" })).unwrap();

      toast.success("OTP verified! You can now edit API / Secret.");

      // ✅ Unlock both fields after OTP verification
      setEditApi(true);
      setEditSecret(true);

      // Close modal & reset otp
      setEditOtpModal(false);
      setOtp("");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Invalid OTP";
      toast.error(errorMessage);
    } finally {
      setOtpLoading(false);
    }
  };

  // ✅ Submit function
  const handleSubmit = async () => {
    if (!form.api || !form.secret || !form.exchange) {
      toast.error("Exchange, API Key, and Secret Key are required");
      return;
    }

    const validPairs = pairs.filter((p) => p.trim() !== "");

    if (validPairs.length === 0) {
      toast.error("At least one pair is required");
      return;
    }

    if (hasDuplicatePairs(validPairs)) {
      toast.error("Duplicate pairs are not allowed!");
      return;
    }

    // Validate each pair format
    for (const pair of validPairs) {
      if (!pair.includes("/") || pair.split("/").length !== 2) {
        toast.error(`Invalid pair format: ${pair}. Use format like BTC/USDT`);
        return;
      }
    }

    // ✅ Direct update without OTP
    const value: any = {
      id: form.id,
      exchange: form.exchange,
      api: form.api,
      secret: form.secret,
      pairs: validPairs,
      twoFaOtp: "",
      emailOtp: "",
    };

    if (form.exchange === "bitmart") {
      value.uid = form.uid;
    }

    if (["bitget", "kucoin", "okx"].includes(form.exchange)) {
      value.passphrase = form.passphrase;
    }

    await performUpdate(value);
  };

  const manageIPs =
    typeof user?.ips === "string" && user.ips.trim()
      ? user.ips
          .split(",")
          .map((ip) => ip.trim())
          .filter(Boolean)
      : [];

  if (!open || !data) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-[#1a1b21] backdrop-blur-xl text-white border-white/5 max-w-2xl max-h-[90vh] overflow-y-auto rounded-[32px] shadow-3xl custom-scrollbar">
        <DialogHeader className="border-b border-white/5 pb-6 mb-6">
          <h3 className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em] mb-1">
            Configuration Shift
          </h3>
          <DialogTitle className="text-2xl font-black tracking-tight uppercase">
            Edit Hub Node
          </DialogTitle>
        </DialogHeader>

        {/* IP Management Matrix */}
        <div className="bg-white/5 border border-white/5 rounded-2xl p-6 mb-8 overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#B2A4FF]/5 blur-[40px] rounded-full pointer-events-none" />
          <div className="flex items-center justify-between mb-4 relative">
            <span className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em]">
              Authorized Relays (IPs)
            </span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(manageIPs.join(", "));
                toast.success("Protocol Matrix Cached");
              }}
              className="text-[10px] font-black text-white/40 hover:text-white uppercase tracking-widest transition-colors"
            >
              Copy All Relays
            </button>
          </div>

          <div className="flex flex-wrap gap-2 relative">
            {userLoading ? (
              <div className="h-6 w-32 bg-white/10 animate-pulse rounded-full" />
            ) : manageIPs.length ? (
              manageIPs.map((ip, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/5 rounded-xl text-[11px] font-mono group/ip transition-all hover:bg-white/10"
                >
                  <span className="text-white/60">{ip}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(ip);
                      toast.success("Relay IP Cached");
                    }}
                    className="text-[9px] font-black text-[#B2A4FF] uppercase tracking-widest hover:text-white"
                  >
                    Copy
                  </button>
                </div>
              ))
            ) : (
              <span className="text-[10px] text-white/20 italic font-medium uppercase tracking-widest">
                No static relays assigned to this account
              </span>
            )}
          </div>
        </div>

        {/* Loading Overlay */}
        {loading && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xl flex items-center justify-center z-[110] rounded-[32px]">
            <div className="bg-[#1a1b21] p-10 rounded-[40px] border border-white/10 shadow-3xl text-center max-w-sm scale-100 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#B2A4FF] to-transparent opacity-50" />
              <Loader2 className="h-12 w-12 animate-spin text-[#B2A4FF] mx-auto mb-6" />
              <h3 className="text-white text-xl font-black uppercase tracking-tight mb-3">
                Syncing Nexus
              </h3>
              <p className="text-white/40 text-[11px] font-bold leading-relaxed uppercase tracking-widest px-4">
                Accessing secure exchange nodes and validating cryptographic
                signatures...
              </p>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {/* API Key */}
          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <Label className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em]">
                API Key Signature
              </Label>
              {isInvalidKey && (
                <button
                  onClick={async () => {
                    if (!editApi) {
                      setEditOtpModal(true);
                      await sendOtpForEdit();
                    } else {
                      setEditApi(false);
                    }
                  }}
                  className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-lg transition-all ${
                    editApi
                      ? "bg-red-500/10 text-red-500 border border-red-500/20"
                      : "bg-[#B2A4FF]/10 text-[#B2A4FF] border border-[#B2A4FF]/20"
                  }`}
                >
                  {editApi ? "Seal Data" : "Unlock Fragment"}
                </button>
              )}
            </div>
            <Input
              name="api"
              value={form.api}
              onChange={handleChange}
              disabled={!editApi}
              className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs font-bold font-mono focus:border-[#B2A4FF]/50 transition-all disabled:opacity-40"
            />
          </div>

          {/* Secret Key */}
          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <Label className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em]">
                Secret Fragment
              </Label>
              {isInvalidKey && (
                <button
                  onClick={async () => {
                    if (!editSecret) {
                      setEditOtpModal(true);
                      await sendOtpForEdit();
                    } else {
                      setEditSecret(false);
                    }
                  }}
                  className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-lg transition-all ${
                    editSecret
                      ? "bg-red-500/10 text-red-500 border border-red-500/20"
                      : "bg-[#B2A4FF]/10 text-[#B2A4FF] border border-[#B2A4FF]/20"
                  }`}
                >
                  {editSecret ? "Seal Data" : "Unlock Fragment"}
                </button>
              )}
            </div>
            <Input
              type="password"
              name="secret"
              value={form.secret}
              onChange={handleChange}
              disabled={!editSecret}
              className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs font-bold font-mono focus:border-[#B2A4FF]/50 transition-all disabled:opacity-40"
            />
          </div>

          {/* Exchange Select */}
          <div className="space-y-2">
            <Label className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em] ml-1">
              Exchange Nexus
            </Label>
            <Select
              value={form.exchange}
              onValueChange={handleSelectChange}
              disabled={isApproved || isInvalidKey}
            >
              <SelectTrigger className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs font-bold focus:ring-[#B2A4FF]/30 disabled:opacity-40">
                <SelectValue placeholder="Select Cluster" />
              </SelectTrigger>
              <SelectContent className="bg-[#1a1b21] border-white/10">
                {exchangeLists.map((item) => (
                  <SelectItem
                    key={item}
                    value={item}
                    className="text-white focus:bg-white/5 focus:text-[#B2A4FF]"
                  >
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Conditional fields */}
          {form.exchange === "bitmart" && (
            <div className="space-y-2">
              <Label className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em] ml-1">
                Entity UID
              </Label>
              <Input
                name="uid"
                value={form.uid}
                onChange={handleChange}
                disabled={isApproved || isInvalidKey}
                className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs font-bold font-mono focus:border-[#B2A4FF]/50 transition-all disabled:opacity-40"
              />
            </div>
          )}

          {["bitget", "kucoin", "okx"].includes(form.exchange) && (
            <div className="space-y-2">
              <Label className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em] ml-1">
                Nexus Passphrase
              </Label>
              <Input
                type="password"
                name="passphrase"
                value={form.passphrase}
                onChange={handleChange}
                disabled={isApproved || isInvalidKey}
                className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs font-bold font-mono focus:border-[#B2A4FF]/50 transition-all disabled:opacity-40"
              />
            </div>
          )}

          {/* Dynamic Pair Inputs */}
          <div className="space-y-3">
            <Label className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em] ml-1">
              Market Vectors
            </Label>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
              {pairs.map((pair, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={pair}
                    onChange={(e) => handlePairChange(index, e.target.value)}
                    placeholder="BTC/USDT"
                    className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs font-bold flex-1"
                    disabled={isInvalidKey}
                  />
                  {pairs.length > 1 && !isApproved && !isInvalidKey && (
                    <button
                      type="button"
                      onClick={() => handleRemovePair(index)}
                      className="w-12 h-12 flex items-center justify-center bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 hover:bg-red-500/20 transition-all"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleAddPair}
              disabled={isInvalidKey}
              className="mt-1 w-full h-11 border border-dashed border-white/10 hover:border-[#B2A4FF]/50 hover:bg-[#B2A4FF]/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-[#B2A4FF] flex items-center justify-center gap-2 transition-all disabled:opacity-20"
            >
              <Plus className="h-4 w-4" />
              Add Market Vector
            </button>
          </div>
        </div>

        {/* Buttons */}
        <DialogFooter className="flex gap-3 pt-8 border-t border-white/5 mt-8">
          <button
            onClick={onClose}
            className="flex-1 h-12 bg-white/5 border border-white/10 rounded-2xl text-white text-[11px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
          >
            Cancel Ship
          </button>
          <button
            onClick={handleSubmit}
            disabled={!isChanged || loading}
            className="flex-[2] h-12 bg-gradient-to-r from-[#B2A4FF] to-[#BAB3E7] rounded-2xl text-black text-[11px] font-black uppercase tracking-widest shadow-lg shadow-[#B2A4FF]/20 active:scale-[0.98] transition-all disabled:opacity-20"
          >
            {loading ? "Saving Protocol..." : "Commit Matrix"}
          </button>
        </DialogFooter>

        {/* OTP Verification Modals */}
        <Dialog open={editOtpModal} onOpenChange={setEditOtpModal}>
          <DialogContent className="bg-[#1a1b21] backdrop-blur-xl text-white border-white/5 rounded-[32px] p-8 max-w-sm">
            <DialogHeader className="text-center mb-6">
              <h3 className="text-[#B2A4FF] text-[9px] font-black uppercase tracking-[0.3em] mb-2">
                Security Breach Prevention
              </h3>
              <DialogTitle className="text-xl font-black uppercase tracking-tight">
                Email Authorization
              </DialogTitle>
              <DialogDescription className="text-white/40 text-xs font-bold pt-2">
                Enter the 6-digit cryptographic signature sent to your mail to
                unlock edit permissions.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              <Input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                className="h-14 bg-white/5 border-white/10 rounded-2xl text-center text-2xl font-black tracking-[0.5em] focus:border-[#B2A4FF]/50 transition-all font-mono"
                disabled={otpLoading}
              />

              <div className="flex flex-col gap-3">
                <button
                  onClick={verifyOtpAndUnlock}
                  disabled={otpLoading}
                  className="h-12 bg-[#B2A4FF] rounded-2xl text-black text-[11px] font-black uppercase tracking-widest active:scale-[0.98] transition-all disabled:opacity-20"
                >
                  {otpLoading ? "Verifying..." : "Auth & Unlock"}
                </button>
                <button
                  onClick={sendOtpForEdit}
                  disabled={otpLoading}
                  className="text-[9px] font-black text-white/40 hover:text-white uppercase tracking-widest text-center transition-colors"
                >
                  {otpLoading ? "Syncing..." : "Resend Signature"}
                </button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={addPairOtpModal} onOpenChange={setAddPairOtpModal}>
          <DialogContent className="bg-[#1a1b21] backdrop-blur-xl text-white border-white/5 rounded-[32px] p-8 max-w-sm">
            <DialogHeader className="text-center mb-6">
              <h3 className="text-[#B2A4FF] text-[9px] font-black uppercase tracking-[0.3em] mb-2">
                Expansion Verification
              </h3>
              <DialogTitle className="text-xl font-black uppercase tracking-tight">
                Market Auth
              </DialogTitle>
              <DialogDescription className="text-white/40 text-xs font-bold pt-2">
                Sign the request with the 6-digit OTP from your email to add new
                market vectors.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              <Input
                type="text"
                maxLength={6}
                value={addPairOtp}
                onChange={(e) =>
                  setAddPairOtp(e.target.value.replace(/\D/g, ""))
                }
                className="h-14 bg-white/5 border-white/10 rounded-2xl text-center text-2xl font-black tracking-[0.5em] focus:border-[#B2A4FF]/50 transition-all font-mono"
                disabled={addPairOtpLoading}
              />

              <div className="flex flex-col gap-3">
                <button
                  onClick={verifyAddPairOtp}
                  disabled={addPairOtpLoading}
                  className="h-12 bg-[#B2A4FF] rounded-2xl text-black text-[11px] font-black uppercase tracking-widest active:scale-[0.98] transition-all disabled:opacity-20"
                >
                  {addPairOtpLoading ? "Verifying..." : "Verify & Add"}
                </button>
                <button
                  onClick={sendOtpForAddPair}
                  disabled={addPairOtpLoading}
                  className="text-[9px] font-black text-white/40 hover:text-white uppercase tracking-widest text-center transition-colors"
                >
                  {addPairOtpLoading ? "Syncing..." : "Resend OTP"}
                </button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
};

// ---------- Main Component ----------
const UserBackgroundSettingcen: React.FC = () => {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const dispatch = useAppDispatch();
  const [openEdit, setOpenEdit] = useState(false);
  const [editData, setEditData] = useState<Admin | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    user,
    loading: userLoading,
    isEmailOtpEnabled,
    // is2FAEnabled,
  } = useAppSelector((state) => state.auth);
  // OTP Modal State for Delete
  const [deleteOtpModal, setDeleteOtpModal] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [twoFaOtp, setTwoFaOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);

  const [exchangeListCreate, setExchangeListCreate] = useState<string[]>([]);

  useEffect(() => {
    if (user?.cenexchange && Array.isArray(user.cenexchange)) {
      setExchangeListCreate(user.cenexchange);
    }
  }, [user]);

  const [newAdmin, setNewAdmin] = useState({
    exchange: "",
    api: "",
    uid: "",
    passphrase: "",
    secret: "",
  });

  // Fetch manage IPs when opening Add Account modal
  const manageIPs =
    typeof user?.ips === "string" && user.ips.trim()
      ? user.ips
          .split(",")
          .map((ip) => ip.trim())
          .filter(Boolean)
      : [];

  useEffect(() => {
    if (addOpen) {
      dispatch(getManageIP() as any);
    }
  }, [addOpen, dispatch]);

  // State for managing multiple pairs
  const [pairs, setPairs] = useState<string[]>([""]);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [totalPages, setTotalPages] = useState(1);

  const exchanges = useAppSelector(selectExchanges);

  const [availablePairs, setAvailablePairs] = useState<PairInfo[]>([]);
  const [selectedPairInfo, setSelectedPairInfo] = useState<PairInfo | null>(
    null,
  );

  function useDebounce<T>(value: T, delay: number): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
      const handler = setTimeout(() => setDebounced(value), delay);
      return () => clearTimeout(handler);
    }, [value, delay]);
    return debounced;
  }

  const [filters, setFilters] = useState<Record<string, any>>({});
  const debouncedFilters = useDebounce(filters, 400);

  useEffect(() => {
    if (!exchanges || exchanges.length === 0) return;

    const pairInfoList: PairInfo[] = [];
    exchanges.forEach((ex: any) => {
      if (!ex.pair) return;
      const pairs = ex.pair
        .split(",")
        .map((p: string) => p.trim().toUpperCase())
        .filter(Boolean);

      pairs.forEach((pair: string) => {
        pairInfoList.push({
          pair,
          exchange: ex.exchange.toLowerCase(),
          displayText: `${pair} (${ex.exchange.toUpperCase()})`,
        });
      });
    });

    setAvailablePairs(pairInfoList);

    // Set default pair ONLY if not already set
    if (pairInfoList.length > 0 && !selectedPairInfo) {
      setSelectedPairInfo(pairInfoList[0]);
    }
  }, [exchanges, selectedPairInfo]);

  const fetchUserDetails = useCallback(async (): Promise<void> => {
    setLoading(true);

    // Show loading toast with info message for initial load
    const loadingToastId = toast.loading(
      "Loading exchange accounts... Validating all API keys, this may take a moment.",
      { duration: Infinity },
    );

    try {
      const payload: any = {
        page: page,
        limit: rowsPerPage,
        search: debouncedFilters,
      };
      const resultAction: any = await dispatch(exchangeList(payload)).unwrap();

      // Filter out any rows that don't have _id
      const safeRows = (resultAction?.data || []).filter(
        (row: any) => row && row._id,
      );

      setAdmins(safeRows);

      // Dismiss loading toast
      toast.dismiss(loadingToastId);
    } catch (error: any) {
      // Dismiss loading toast
      toast.dismiss(loadingToastId);
      toast.error(error || "Failed to fetch exchange list");
    } finally {
      setLoading(false);
    }
  }, [dispatch, debouncedFilters, page, rowsPerPage]);

  // Handle pair change for specific index
  const handlePairChange = (index: number, value: string) => {
    const formattedValue = value.toUpperCase().replace(/[^A-Z0-9/]/g, "");
    const newPairs = [...pairs];
    newPairs[index] = formattedValue;
    setPairs(newPairs);
  };

  // Add new pair input
  const handleAddPair = () => {
    setPairs([...pairs, ""]);
  };

  // Remove pair input
  const handleRemovePair = (index: number) => {
    if (pairs.length > 1) {
      const newPairs = pairs.filter((_, i) => i !== index);
      setPairs(newPairs);
    }
  };

  const validateForm = useCallback((): boolean => {
    if (!newAdmin.exchange.trim()) {
      toast.error("Exchange is required");
      return false;
    }

    if (!newAdmin.api.trim()) {
      toast.error("API Key is required");
      return false;
    }

    if (newAdmin.exchange === "bitmart" && !newAdmin.uid) {
      toast.error("UID is required for Bitmart");
      return false;
    }

    if (
      (newAdmin.exchange === "bitget" ||
        newAdmin.exchange === "kucoin" ||
        newAdmin.exchange === "okx") &&
      !newAdmin.passphrase
    ) {
      toast.error("Passphrase is required");
      return false;
    }

    if (!newAdmin.secret.trim()) {
      toast.error("Secret Key is required");
      return false;
    }

    // Filter out empty pairs and validate
    const validPairs = pairs.filter((p) => p.trim() !== "");

    if (validPairs.length === 0) {
      toast.error("At least one pair is required");
      return false;
    }

    // Validate each pair format
    for (const pair of validPairs) {
      if (!pair.includes("/") || pair.split("/").length !== 2) {
        toast.error(`Invalid pair format: ${pair}. Use format like BTC/USDT`);
        return false;
      }
    }

    return true;
  }, [newAdmin, pairs]);

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    // Show loading toast with info message
    const loadingToastId = toast.loading(
      "Validating API keys... This may take a moment as we verify your credentials with the exchange.",
      { duration: Infinity },
    );

    try {
      // Filter out empty pairs
      const validPairs = pairs.filter((p) => p.trim() !== "");

      const payload: any = {
        exchange: newAdmin.exchange,
        api: newAdmin.api,
        secret: newAdmin.secret,
        pairs: validPairs, // Send as array
      };

      if (newAdmin.exchange === "bitmart") {
        payload.uid = newAdmin.uid;
      }

      if (newAdmin.exchange === "bitget") {
        payload.passphrase = newAdmin.passphrase;
      }

      if (newAdmin.exchange === "kucoin") {
        payload.passphrase = newAdmin.passphrase;
      }

      if (newAdmin.exchange === "okx") {
        payload.passphrase = newAdmin.passphrase;
      }

      const result = await dispatch(createExchange(payload)).unwrap();

      // Dismiss loading toast
      toast.dismiss(loadingToastId);

      toast.success(result?.msg || "Account added successfully!");

      setNewAdmin({
        exchange: "",
        api: "",
        uid: "",
        passphrase: "",
        secret: "",
      });
      setPairs([""]);
      setAddOpen(false);

      await fetchUserDetails();
    } catch (err: any) {
      // Dismiss loading toast
      toast.dismiss(loadingToastId);

      toast.error(err || "Failed to add account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Helper function to send OTP for delete action
  const sendOtpForDelete = async () => {
    setOtpLoading(true);
    try {
      await dispatch(sendTabStatusOtp()).unwrap();
      toast.success("OTP sent to your email");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Failed to send OTP";
      toast.error(errorMessage);
      setDeleteOtpModal(false);
      setPendingDeleteId(null);
    } finally {
      setOtpLoading(false);
    }
  };

  // ✅ Helper function to perform actual delete
  const performDelete = async (
    id: string,
    // twoFaOtp: string,
    emailOtp: string,
  ) => {
    setLoading(true);
    try {
      const result = await dispatch(
        deleteExchange({ id, twoFaOtp, emailOtp }),
      ).unwrap();

      toast.success(result?.msg || "Account deleted successfully!");

      // ✅ Refresh the list after successful delete
      await fetchUserDetails();
    } catch (err: any) {
      toast.error(
        err ||
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          err?.message ||
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Failed to delete account",
      );
    } finally {
      setLoading(false);
    }
  };

  // ✅ Verify OTP and delete
  const verifyAndDelete = async () => {
    if (!pendingDeleteId) {
      toast.error("No account selected for deletion");
      return;
    }

    // Validate OTP if email OTP is enabled
    if (isEmailOtpEnabled && (!otp || otp.length !== 6)) {
      toast.error("Please enter a valid 6-digit email OTP");
      return;
    }

    // Validate 2FA if enabled
    // if (is2FAEnabled && (!twoFaOtp || twoFaOtp.length !== 6)) {
    //   toast.error("Please enter a valid 6-digit 2FA code");
    //   return;
    // }

    setOtpLoading(true);
    try {
      // Verify email OTP if enabled
      // if (isEmailOtpEnabled) {
      //   await dispatch(
      //     verifyEmailOtpApi({ otp: otp, type: "enable" })
      //   ).unwrap();
      // }

      // Perform delete
      await performDelete(
        pendingDeleteId,
        // is2FAEnabled ? twoFaOtp : "",
        isEmailOtpEnabled ? otp : "",
      );

      // Close modal and reset
      setDeleteOtpModal(false);
      setOtp("");
      setTwoFaOtp("");
      setPendingDeleteId(null);
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Invalid OTP";
      toast.error(errorMessage);
    } finally {
      setOtpLoading(false);
    }
  };

  // ✅ Main delete handler with OTP check
  const handleDeleteAccount = async (id: string) => {
    if (!id) return;

    if (isEmailOtpEnabled) {
      // Require OTP verification
      setPendingDeleteId(id);
      setDeleteOtpModal(true);

      // Send OTP if email OTP is enabled
      if (isEmailOtpEnabled) {
        await sendOtpForDelete();
      }
    } else {
      // Direct delete without OTP
      await performDelete(id, "");
    }
  };

  // Refresh data after edit
  const handleEditAccount = useCallback(async () => {
    console.log("handleEditAccount called - refreshing data...");
    await fetchUserDetails();
    console.log("Data refresh complete");
  }, [fetchUserDetails]);

  // const handleDelete = useCallback(async () => {
  //   if (selected.length === 0) return;

  //   try {
  //     setAdmins((prev) => prev.filter((a) => !selected.includes(a._id || "")));
  //     setSelected([]);
  //     toast.success("Accounts deleted successfully!", {
  //       style: { backgroundColor: "#16a34a", color: "white" },
  //     );
  //   } catch (err) {
  //     toast.error("Failed to delete accounts");
  //   }
  // }, [selected]);

  const handleOpenEdit = useCallback((row: Admin) => {
    if (!row || !row._id) return;
    setEditData(row);
    setOpenEdit(true);
  }, []);

  const handleCloseEdit = useCallback(() => {
    setOpenEdit(false);
    setEditData(null);
  }, []);

  const PairCell = ({ row }: { row: any }) => {
    const [showAllModal, setShowAllModal] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
      const checkMobile = () => {
        setIsMobile(window.innerWidth < 768);
      };
      checkMobile();
      window.addEventListener("resize", checkMobile);
      return () => window.removeEventListener("resize", checkMobile);
    }, []);

    let pairsArray: string[] = [];
    if (row.pair) {
      if (typeof row.pair === "string") {
        pairsArray = row.pair
          .split(",")
          .map((p: string) => p.trim())
          .filter((p: any) => p);
      } else if (Array.isArray(row.pair)) {
        pairsArray = row.pair.filter((p: any) => p);
      }
    }

    if (pairsArray.length === 0) {
      return <span>—</span>;
    }

    const maxVisiblePairs = isMobile ? 2 : 4;
    const visiblePairs = pairsArray.slice(0, maxVisiblePairs);
    const remainingCount = pairsArray.length - maxVisiblePairs;
    const isSingleLine = isMobile;

    return (
      <>
        <div className="w-full">
          {!isSingleLine ? (
            <>
              <div className="flex flex-wrap gap-1 mb-1">
                {visiblePairs.slice(0, 2).map((pair, index) => (
                  <PairButton key={index} pair={pair} />
                ))}
              </div>
              <div className="flex flex-wrap gap-1">
                {visiblePairs.slice(2, 4).map((pair, index) => (
                  <PairButton key={index} pair={pair} />
                ))}
                {remainingCount > 0 && (
                  <MoreButton
                    count={remainingCount}
                    onClick={() => setShowAllModal(true)}
                    isMobile={isMobile}
                  />
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-wrap gap-1">
              {visiblePairs.slice(0, 2).map((pair: string, index: number) => (
                <PairButton key={index} pair={pair} isMobile={isMobile} />
              ))}
              {remainingCount > 0 && (
                <MoreButton
                  count={remainingCount}
                  onClick={() => setShowAllModal(true)}
                  isMobile={isMobile}
                />
              )}
            </div>
          )}
        </div>

        {showAllModal && (
          <AllPairsModal
            pairs={pairsArray}
            onClose={() => setShowAllModal(false)}
          />
        )}
      </>
    );
  };

  const PairButton = ({
    pair,
    isMobile = false,
  }: {
    pair: string;
    isMobile?: boolean;
  }) => (
    <button
      onClick={(e) => {
        e.stopPropagation();
        console.log("Selected pair:", pair);
      }}
      className={`
        px-2.5 py-1 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-full transition-colors
        ${isMobile ? "text-[10px]" : "text-xs"}
      `}
    >
      {pair}
    </button>
  );

  const MoreButton = ({
    count,
    onClick,
    isMobile = false,
  }: {
    count: number;
    onClick: () => void;
    isMobile?: boolean;
  }) => (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`
        px-2.5 py-1 bg-gray-900 hover:bg-gray-800 border border-gray-700 rounded-full transition-colors
        ${isMobile ? "min-w-[50px]" : "min-w-[60px]"}
        ${isMobile ? "text-[10px]" : "text-xs"}
      `}
    >
      +{count} more
    </button>
  );

  const AllPairsModal = ({
    pairs,
    onClose,
  }: {
    pairs: string[];
    onClose: () => void;
  }) => (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-[#1E293B] p-6 rounded-lg shadow-xl border border-gray-700 max-w-2xl max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-white">
            All Trading Pairs
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="text-sm text-gray-400 mb-4">
          Total: {pairs.length} pairs
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {pairs.map((pair, index) => (
            <div
              key={index}
              className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-sm text-white"
            >
              {pair}
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );

  const pairOptions = useMemo(() => {
    if (!availablePairs?.length) return [];
    return Array.from(new Set(availablePairs.map((p) => p.pair)));
  }, [availablePairs]);

  const userListColumns = useMemo(
    () => [
      {
        key: "api",
        label: "API Key",
        renderCell: (row: Admin) => <span className="truncate">{row.api}</span>,
      },
      {
        key: "secret",
        label: "Secret Key",
        renderCell: (row: Admin) => (
          <span className="truncate">{row.secret}</span>
        ),
      },
      {
        key: "pair",
        label: "Pair",
        className: "min-w-[120px] md:min-w-[180px]",
        filterType: "dropdown" as const,
        filterOptions: pairOptions,
        renderCell: (row: Admin) => <PairCell row={row} />,
      },
      {
        key: "exchange",
        label: "Exchange",
        filterType: "dropdown" as const,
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
        renderCell: (row: Admin) => (
          <span>
            {row.exchange
              ? row.exchange.charAt(0).toUpperCase() + row.exchange.slice(1)
              : ""}
          </span>
        ),
      },
      {
        key: "status",
        label: "Status",
        filterType: "dropdown" as const,
        filterOptions: ["Pending", "Approved", "Cancelled"],
        renderCell: (row: Admin) => {
          const status = String(row?.status).toLowerCase();
          const sizeClasses = "text-xs md:text-sm font-semibold";

          if (status.includes("pending"))
            return (
              <span className={`text-yellow-500 ${sizeClasses}`}>Pending</span>
            );
          if (status.includes("approved"))
            return (
              <span className={`text-green-500 ${sizeClasses}`}>Approved</span>
            );
          if (status.includes("cancelled") || status.includes("canceled"))
            return (
              <span className={`text-red-500 ${sizeClasses}`}>Cancelled</span>
            );

          return (
            <span className={`text-orange-500 ${sizeClasses}`}>
              Invalid key
            </span>
          );
        },
      },
      {
        key: "action",
        label: "Action",
        disableSearch: true,
        className: "min-w-[100px]",
        renderCell: (row: Admin) => {
          const status = String(row?.status).toLowerCase();
          const isCancelled = status.includes("cancelled");
          const isApproved = status.includes("approved");
          const isInvalidKey = status.includes("invalid_key");

          if (!isCancelled && !isInvalidKey && !isApproved) {
            return <span>--</span>;
          }

          return (
            <div className="flex gap-2">
              <button
                onClick={() => handleOpenEdit(row)}
                className="w-9 h-9 flex items-center justify-center bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-[#B2A4FF] transition-all active:scale-[0.9]"
                title="Edit Configuration"
              >
                <Edit className="h-4 w-4" />
              </button>
              {isCancelled && (
                <button
                  onClick={() => row?._id && handleDeleteAccount(row._id)}
                  className="w-9 h-9 flex items-center justify-center bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 rounded-xl text-red-500 transition-all active:scale-[0.9]"
                  title="Wipe Credentials"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          );
        },
      },
    ],
    [handleOpenEdit, handleDeleteAccount, pairOptions],
  );

  useEffect(() => {
    fetchUserDetails();
  }, [fetchUserDetails]);

  const fetchUsers = async () => {
    try {
      const res = await dispatch(getAllUserApi()).unwrap();
      console.log("User API Response:", res);
    } catch (error) {
      console.error("Failed to fetch user list:", error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [dispatch]);

  const resetNewAdmin = () => {
    setNewAdmin({
      exchange: "",
      api: "",
      uid: "",
      passphrase: "",
      secret: "",
    });
    setPairs([""]);
  };

  return (
    <div className="relative min-h-screen">
      {/* Ambient Background Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#B2A4FF]/10 blur-[120px] rounded-full pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#BAB3E7]/10 blur-[120px] rounded-full pointer-events-none z-0" />

      <div className="relative z-10 space-y-6">
        <div className="bg-[#1a1b21]/40 backdrop-blur-xl rounded-[32px] border border-white/5 shadow-2xl overflow-hidden">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-8 gap-4 border-b border-white/5">
            <div className="space-y-1">
              <h3 className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em]">
                Deployment Matrix
              </h3>
              <h2 className="text-white text-2xl font-black tracking-tight uppercase">
                Exchange Infrastructure
              </h2>
            </div>
            <Button
              variant="premium"
              size="lg"
              onClick={() => setAddOpen(true)}
              className="h-12 px-8 rounded-2xl text-[12px]"
            >
              <Plus size={18} strokeWidth={3} className="mr-2" />
              <span>Initialize Node</span>
            </Button>
          </div>

          <div className="p-8">
            <DataGrid
              columns={userListColumns as any}
              data={admins}
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(val) => {
                setRowsPerPage(val);
                setPage(1);
              }}
              onFilterChange={(value) => {
                setFilters(value);
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {/* Popups & Overlays */}
      {/* Loading Overlay for Exchange List Fetch - Full Screen Blur */}
      {loading && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xl flex items-center justify-center z-[100]">
          <div className="bg-[#1a1b21] p-10 rounded-[40px] border border-white/10 shadow-3xl text-center max-w-sm scale-110 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#B2A4FF] to-transparent opacity-50" />
            <Loader2 className="h-12 w-12 animate-spin text-[#B2A4FF] mx-auto mb-6" />
            <h3 className="text-white text-xl font-black uppercase tracking-tight mb-3">
              Syncing Nexus
            </h3>
            <p className="text-white/40 text-[11px] font-bold leading-relaxed uppercase tracking-widest px-4">
              Accessing secure exchange nodes and validating cryptographic
              signatures...
            </p>
          </div>
        </div>
      )}

      <Modal
        open={addOpen}
        onClose={() => {
          setAddOpen(false);
          resetNewAdmin();
        }}
        title="Node Initialization"
        description="Establish secure websocket tunneling with master exchange nodes."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAddAccount} className="space-y-6">
          {/* Loading Overlay */}
          {loading && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-xl flex items-center justify-center z-[110]">
              <div className="bg-[#1a1b21] p-10 rounded-[40px] border border-white/10 shadow-3xl text-center max-w-sm scale-110 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#B2A4FF] to-transparent opacity-50" />
                <Loader2 className="h-12 w-12 animate-spin text-[#B2A4FF] mx-auto mb-6" />
                <h3 className="text-white text-xl font-black uppercase tracking-tight mb-3">
                  Syncing Nexus
                </h3>
                <p className="text-white/40 text-[11px] font-bold leading-relaxed uppercase tracking-widest px-4">
                  Accessing secure exchange nodes and validating cryptographic
                  signatures...
                </p>
              </div>
            </div>
          )}

          {/* IP Info Block */}
          <div className="bg-white/5 border border-white/5 rounded-2xl p-4 overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[#B2A4FF] text-[9px] font-black uppercase tracking-widest">
                Authorized Relays (IPs)
              </span>
              {manageIPs.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(manageIPs.join(", "));
                    toast.success("Protocol IPs Cached");
                  }}
                  className="text-[9px] font-black text-white/40 hover:text-white uppercase tracking-widest transition-colors"
                >
                  Copy Matrix
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {userLoading ? (
                <div className="animate-pulse h-4 w-32 bg-white/10 rounded-full" />
              ) : manageIPs.length > 0 ? (
                manageIPs.slice(0, 3).map((ip, i) => (
                  <span
                    key={i}
                    className="text-[10px] bg-white/5 border border-white/5 px-2 py-1 rounded-lg text-white/60 font-mono tracking-tighter"
                  >
                    {ip}
                  </span>
                ))
              ) : (
                <span className="text-[10px] text-white/20 italic">
                  No static relays assigned
                </span>
              )}
              {manageIPs.length > 3 && (
                <span className="text-[9px] text-white/40 font-black flex items-center">
                  +{manageIPs.length - 3} MORE
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em] mb-2 block ml-1">
                Exchange Nexus
              </Label>
              <Select
                value={newAdmin.exchange}
                onValueChange={(val: any) =>
                  setNewAdmin({ ...newAdmin, exchange: val })
                }
              >
                <SelectTrigger className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs font-bold focus:ring-[#B2A4FF]/30">
                  <SelectValue placeholder="Select Cluster" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a1b21] border-white/10">
                  {exchangeListCreate.map((item) => (
                    <SelectItem
                      key={item}
                      value={item}
                      className="text-white focus:bg-white/5 focus:text-[#B2A4FF]"
                    >
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {newAdmin.exchange === "bitmart" && (
              <div>
                <Label className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em] mb-2 block ml-1">
                  Entity UID
                </Label>
                <Input
                  value={newAdmin.uid}
                  onChange={(e) =>
                    setNewAdmin({ ...newAdmin, uid: e.target.value })
                  }
                  className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs font-bold focus:border-[#B2A4FF]/50 transition-all"
                />
              </div>
            )}

            {["bitget", "kucoin", "okx"].includes(newAdmin.exchange) && (
              <div>
                <Label className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em] mb-2 block ml-1">
                  Nexus Passphrase
                </Label>
                <Input
                  type="password"
                  value={newAdmin.passphrase}
                  onChange={(e) =>
                    setNewAdmin({ ...newAdmin, passphrase: e.target.value })
                  }
                  className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs font-bold focus:border-[#B2A4FF]/50 transition-all font-mono"
                />
              </div>
            )}

            <div>
              <Label className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em] mb-2 block ml-1">
                API Key Signature
              </Label>
              <Input
                value={newAdmin.api}
                onChange={(e) =>
                  setNewAdmin({ ...newAdmin, api: e.target.value })
                }
                className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs font-bold focus:border-[#B2A4FF]/50 transition-all font-mono"
              />
            </div>

            <div>
              <Label className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em] mb-2 block ml-1">
                Secret Fragment
              </Label>
              <Input
                type="password"
                value={newAdmin.secret}
                onChange={(e) =>
                  setNewAdmin({ ...newAdmin, secret: e.target.value })
                }
                className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs font-bold focus:border-[#B2A4FF]/50 transition-all font-mono"
              />
            </div>

            <div>
              <Label className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em] mb-2 block ml-1">
                Market Vectors
              </Label>
              <div className="space-y-2">
                {pairs.map((pair, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={pair}
                      onChange={(e) => handlePairChange(index, e.target.value)}
                      placeholder="BTC/USDT"
                      className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs font-bold flex-1"
                    />
                    {pairs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePair(index)}
                        className="w-12 h-12 flex items-center justify-center bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 hover:bg-red-500/20 transition-all"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleAddPair}
                className="mt-3 w-full h-11 border border-dashed border-white/10 hover:border-[#B2A4FF]/50 hover:bg-[#B2A4FF]/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-[#B2A4FF] flex items-center justify-center gap-2 transition-all"
              >
                <Plus className="h-4 w-4" />
                Add Market Vector
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-6">
            <button
              type="button"
              onClick={() => {
                setAddOpen(false);
                resetNewAdmin();
              }}
              className="flex-1 h-12 bg-white/5 border border-white/10 rounded-2xl text-white text-[11px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
            >
              Abort
            </button>
            <Button
              type="submit"
              variant="premium"
              loading={loading}
              loadingText="Initializing..."
              className="flex-[2] h-12 rounded-2xl text-[11px]"
            >
              Commit Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* ✅ OTP Verification Modal for Delete */}
      <Dialog open={deleteOtpModal} onOpenChange={setDeleteOtpModal}>
        <DialogContent className="bg-[#1a1b21] backdrop-blur-xl text-white border-white/5 rounded-[32px] p-8 max-w-sm">
          <DialogHeader className="text-center mb-6">
            <h3 className="text-red-500 text-[9px] font-black uppercase tracking-[0.3em] mb-2">
              Destructive Operation
            </h3>
            <DialogTitle className="text-xl font-black uppercase tracking-tight text-white">
              Wipe Authorization
            </DialogTitle>
            <DialogDescription className="text-white/40 text-xs font-bold pt-2">
              Enter the 6-digit cryptographic signature sent to your email to
              confirm infrastructure deletion.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div>
              <Label className="text-[#B2A4FF] text-[10px] font-black uppercase tracking-[0.2em] mb-2 block text-center">
                Security Signature
              </Label>
              <Input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="h-14 bg-white/5 border-white/10 rounded-2xl text-center text-2xl font-black tracking-[0.5em] focus:border-red-500/50 transition-all font-mono"
                disabled={otpLoading}
              />
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={verifyAndDelete}
                disabled={otpLoading}
                className="h-12 bg-red-500 rounded-2xl text-white text-[11px] font-black uppercase tracking-widest active:scale-[0.98] transition-all disabled:opacity-20 shadow-lg shadow-red-500/20"
              >
                {otpLoading ? "De-initializing..." : "Authorize Wipe"}
              </button>
              <div className="flex justify-between items-center px-2">
                <button
                  onClick={() => {
                    setDeleteOtpModal(false);
                    setOtp("");
                    setPendingDeleteId(null);
                  }}
                  disabled={otpLoading}
                  className="text-[9px] font-black text-white/40 hover:text-white uppercase tracking-widest transition-colors"
                >
                  Abort
                </button>
                <button
                  onClick={sendOtpForDelete}
                  disabled={otpLoading}
                  className="text-[9px] font-black text-[#B2A4FF] hover:text-white uppercase tracking-widest transition-colors"
                >
                  Resend Code
                </button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <EditPopup
        open={openEdit}
        onClose={handleCloseEdit}
        data={editData}
        onSave={handleEditAccount}
      />
    </div>
  );
};

export default UserBackgroundSettingcen;
