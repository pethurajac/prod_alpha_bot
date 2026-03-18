import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  getuser,
  updateImage,
  updateProfile,
  getProfile,
} from "../store/slices/authThunks";

import {
  setViewEmailVerification,
  sendTabStatusOtp,
} from "../store/slices/authSlice";

import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

import { Input } from "./ui/input";
import { Label } from "./ui/label1";
import { Separator } from "./ui/separator1";
import { Edit, Loader2, Zap } from "lucide-react";
import { RootState } from "../store";
import { motion, AnimatePresence } from "framer-motion";
import Modal from "./ui/Modal";

interface ViewInformationProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewInformation({ open, onOpenChange }: ViewInformationProps) {
  const dispatch = useAppDispatch();
  // Get user from AUTH slice
  const {
    user,
    isEmailOtpEnabled,
    loading: authLoading,
  } = useAppSelector((state) => state.auth);

  const [username, setUsername] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [twoFaOtp, setTwoFaOtp] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [showEmailOtpModal, setShowEmailOtpModal] = useState(false);
  const [pendingSave, setPendingSave] = useState(false);

  const { userAllTypes } = useAppSelector((state: RootState) => state.auth);

  const [show2FAModal, setShow2FAModal] = useState(false);

  // IMAGE UPLOAD STATES
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imgUrl, setImgUrl] = useState<string>("");
  const [isChanged, setIsChanged] = useState<boolean>(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [loadingOTPToken, setLoadingOTPToken] = useState(false);

  const handleEditClick = () => fileInputRef.current?.click();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Only image files are allowed!");
      e.target.value = "";
      return;
    }

    const MAX_SIZE = 2 * 1024 * 1024; // 2MB
    if (file.size > MAX_SIZE) {
      toast.error("File size must be less than 2MB!");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
    setIsChanged(true);

    const reader = new FileReader();
    reader.onload = () => setImgUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const userInfo = user
    ? {
        username: user?.name ?? "",
        email: user?.email ?? "",
        role: user?.role ?? "",
        phoneNo: user?.phoneNo ?? "",
        accountCreated: user?.createdAt,
        lastLogin: user?.lastLogin,
        profileImage: user?.profileImage ?? "",
      }
    : null;
  const handleSave = async () => {
    if (isEmailOtpEnabled) {
      setUploadLoading(true); // ✅ Show loader on Save Changes button
      await sendEmailOtp(); // ✅ send otp + open modal
      setUploadLoading(false); // ✅ Hide loader after OTP is sent
      return;
    }

    // if (is2FAEnabled) {
    //   setShowEmailOtpModal(true); // ✅ open modal for 2FA
    //   return;
    // }

    // if neither enabled → directly update profile
    await performFinalSave();
  };

  const handleMainDialogClose = (isOpen: boolean) => {
    if (!isOpen) {
      onOpenChange(false);
    }
  };

  // ✅ Prevent infinite loop with ref
  const hasFetchedProfile = useRef(false);

  useEffect(() => {
    if (open && !hasFetchedProfile.current) {
      dispatch(getProfile());
      hasFetchedProfile.current = true;
    } else if (!open) {
      hasFetchedProfile.current = false;
    }
  }, [user, dispatch]);

  useEffect(() => {
    if (open && userInfo) {
      setUsername(userInfo.username || "");
      setPhoneNumber(userInfo.phoneNo || "");
    }
  }, [open]);
  const verifyOtpAndSave = async () => {
    if (!emailOtp || emailOtp.length !== 6) {
      toast.error("Please enter valid 6-digit Email OTP");
      return;
    }

    await performFinalSave();
  };
  const handleSubmitOtpModal = async () => {
    if (isEmailOtpEnabled && emailOtp.length !== 6) {
      toast.error("Please enter valid 6-digit Email OTP");
      return;
    }

    // if (is2FAEnabled && twoFaOtp.length !== 6) {
    //   toast.error("Please enter valid 6-digit 2FA OTP");
    //   return;
    // }

    await performFinalSave(); // ✅ calls updateProfile
  };
  const sendEmailOtp = async (useResendLoader = false) => {
    if (useResendLoader) {
      setLoadingOTPToken(true);
    }

    try {
      const res = await dispatch(sendTabStatusOtp()).unwrap();

      toast.success(res?.message || "OTP sent to your email!✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      setShowEmailOtpModal(true);
    } catch (error: any) {
      toast.error(
        error ||
          error?.response?.data?.message ||
          error?.data.response?.data?.message ||
          error?.data?.message ||
          error?.message ||
          "Failed to send OTP ❌",
        {
          style: { backgroundColor: "#dc2626", color: "white" },
        },
      );
      setShowEmailOtpModal(false);
    } finally {
      if (useResendLoader) {
        setLoadingOTPToken(false);
      }
    }
  };

  const performFinalSave = async () => {
    setUploadLoading(true);

    // ✅ VALIDATION FIRST
    if (!/^\d+$/.test(phoneNumber)) {
      toast.error("Phone number must contain digits only");
      setUploadLoading(false);
      return;
    }

    if (phoneNumber.length < 10 || phoneNumber.length > 15) {
      toast.error("Phone number must be 10 to 15 digits");
      setUploadLoading(false);
      return;
    }

    try {
      await dispatch(
        updateProfile({
          name: username,
          phoneNo: phoneNumber,
          twoFaOtp,
          emailOtp,
        }),
      ).unwrap();

      // ✅ Upload image IF changed
      if (isChanged && selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);

        const result = await dispatch(updateImage(formData));

        if (result.type === updateImage.rejected.type) {
          toast.error(result.payload || ("Image upload failed" as any));
          setUploadLoading(false);
          return;
        }
      }

      toast.success("Profile updated successfully✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      await dispatch(getuser()).unwrap();
      await dispatch(getProfile()).unwrap();

      // ✅ Reset UI
      setIsChanged(false);
      setSelectedFile(null);
      setTwoFaOtp("");
      setEmailOtp("");
      setShowEmailOtpModal(false);
      setPendingSave(false);

      onOpenChange(false);
    } catch (err: any) {
      // ✅ When unwrap() rejects, err is the rejectWithValue payload directly
      // The updateProfile thunk returns: rejectWithValue(error?.response?.data?.message || "Failed to update profile")
      // So err is already the error message string
      const errorMessage =
        typeof err === "string"
          ? err
          : err?.message || "Failed to update profile";

      toast.error(errorMessage);
    } finally {
      setUploadLoading(false);
    }
  };

  return (
    <>
      <Modal
        open={open}
        onClose={() => handleMainDialogClose(false)}
        title={
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#B2A4FF]/10 flex items-center justify-center text-[#B2A4FF]">
              <Edit size={18} />
            </div>
            <span className="font-black uppercase tracking-tight">
              Account Information
            </span>
          </div>
        }
        description={
          <span className="text-[#555] text-xs font-bold uppercase tracking-widest">
            Institutional Identity Management
          </span>
        }
      >
        <div className="relative space-y-5 p-1 overflow-hidden">
          {/* 🌌 Ambient Background Glows */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#B2A4FF]/10 blur-[60px] rounded-full pointer-events-none -z-10" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-[#BAB3E7]/5 blur-[60px] rounded-full pointer-events-none -z-10" />

          {/* Profile Section with Glow */}
          <div className="relative group flex justify-center py-2">
            <div className="absolute inset-0 bg-[#B2A4FF]/5 blur-xl rounded-full opacity-50 group-hover:opacity-100 transition-opacity" />
            <div className="relative w-24 h-24">
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                disabled={uploadLoading}
              />
              <div className="w-full h-full rounded-2xl border-2 border-white/10 p-1 bg-[#1a1b21] group-hover:border-[#B2A4FF]/30 transition-all shadow-2xl">
                <img
                  src={imgUrl || userInfo?.profileImage}
                  alt="Profile"
                  className="w-full h-full rounded-xl object-cover"
                />
              </div>
              <button
                onClick={handleEditClick}
                className="absolute -bottom-2 -right-2 w-8 h-8 bg-[#B2A4FF] text-[#1a1b21] rounded-xl
                           flex items-center justify-center border-2 border-[#1a1b21] cursor-pointer
                           hover:scale-110 transition-all shadow-xl z-20"
              >
                {uploadLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Edit className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black text-[#555] uppercase tracking-[0.2em] pl-1">
                User Name
              </Label>
              <Input
                value={username}
                onChange={(e) => {
                  const value = e.target.value;
                  const cleaned = value.replace(/[^a-zA-Z0-9]/g, "");
                  setUsername(cleaned);
                }}
                disabled={uploadLoading}
                className="bg-black/20 border-white/10 text-white rounded-xl h-11 px-4 focus:border-[#B2A4FF]/50 transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-black text-[#555] uppercase tracking-[0.2em] pl-1">
                Email Terminal
              </Label>
              <div className="bg-white/5 border border-white/5 rounded-xl h-11 px-4 flex items-center">
                <p className="text-white font-mono text-sm opacity-60 truncate">
                  {userInfo?.email}
                </p>
              </div>
            </div>

            <div className="space-y-1.5 flex flex-col">
              <Label className="text-[10px] font-black text-[#555] uppercase tracking-[0.2em] pl-1">
                Security Role
              </Label>
              <div className="mt-1">
                <Badge className="bg-[#B2A4FF]/10 text-[#B2A4FF] border-[#B2A4FF]/20 rounded-lg px-3 py-1 font-black shadow-[0_0_15px_rgba(178,164,255,0.1)]">
                  {userInfo?.role}
                </Badge>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-black text-[#555] uppercase tracking-[0.2em] pl-1">
                Phone Link
              </Label>
              <Input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={phoneNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  if (value.length <= 15) setPhoneNumber(value);
                }}
                disabled={uploadLoading}
                className={`bg-black/20 border-white/10 text-white rounded-xl h-11 px-4 focus:border-[#B2A4FF]/50 transition-all ${phoneNumber && (phoneNumber.length < 10 || phoneNumber.length > 15) ? "border-red-500/50" : ""}`}
              />
            </div>
          </div>

          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/5 to-transparent" />

          {/* Dynamic Timestamps */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl">
              <p className="text-[9px] font-bold text-[#555] uppercase tracking-widest mb-1">
                Creation Date
              </p>
              <p className="text-xs text-white/80 font-mono">
                {new Date(userInfo?.accountCreated || "").toLocaleDateString(
                  "en-IN",
                  { day: "2-digit", month: "short", year: "numeric" },
                )}
              </p>
            </div>
            <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl">
              <p className="text-[9px] font-bold text-[#555] uppercase tracking-widest mb-1">
                Last Access
              </p>
              <p className="text-xs text-white/80 font-mono">
                {new Date(userInfo?.lastLogin || "").toLocaleTimeString(
                  "en-IN",
                  { hour: "2-digit", minute: "2-digit" },
                )}
              </p>
            </div>
          </div>

          {userAllTypes && userAllTypes?.length > 1 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-[#B2A4FF]/5 rounded-2xl border border-[#B2A4FF]/10">
                <div className="space-y-1">
                  <h3 className="text-[12px] font-black text-white uppercase tracking-tight">
                    Email Guardian
                  </h3>
                  <p className="text-[10px] text-[#555] font-medium uppercase tracking-tighter">
                    {isEmailOtpEnabled ? "Active Protocol" : "Standby Mode"}
                  </p>
                </div>
                <button
                  onClick={() => dispatch(setViewEmailVerification(true))}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    isEmailOtpEnabled
                      ? "bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20"
                      : "bg-[#B2A4FF] text-[#1a1b21] shadow-[0_4px_15px_rgba(178,164,255,0.3)] hover:scale-105"
                  }`}
                >
                  {isEmailOtpEnabled ? "Disable" : "Enable"}
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-[#BAB3E7]/5 rounded-2xl border border-[#BAB3E7]/10">
                <div className="space-y-1">
                  <h3 className="text-[12px] font-black text-white uppercase tracking-tight">
                    Authenticator (2FA)
                  </h3>
                  <p className="text-[10px] text-[#555] font-medium uppercase tracking-tighter">
                    Secure Neural Link
                  </p>
                </div>
                <button
                  onClick={() => {
                    dispatch(getProfile());
                    setShow2FAModal(true);
                  }}
                  className="px-4 py-2 bg-[#BAB3E7] text-[#1a1b21] rounded-xl text-[10px] font-black uppercase tracking-widest shadow-[0_4px_15px_rgba(186,179,231,0.3)] hover:scale-105 transition-all"
                >
                  Manage
                </button>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              translate="no"
              onClick={handleSave}
              variant="premium"
              className="flex-1 h-12 rounded-xl text-xs font-black"
              disabled={
                uploadLoading ||
                !phoneNumber ||
                phoneNumber.length < 10 ||
                phoneNumber.length > 15
              }
            >
              {uploadLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "SYCHRONIZE PROFILE"
              )}
            </Button>

            <Button
              type="button"
              translate="no"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 h-12 rounded-xl border-white/10 hover:bg-white/5 text-white bg-transparent text-xs font-black uppercase tracking-widest"
              disabled={uploadLoading}
            >
              Terminate
            </Button>
          </div>
        </div>
      </Modal>
      <Modal
        open={showEmailOtpModal}
        onClose={() => {
          setShowEmailOtpModal(false);
          setEmailOtp("");
          setTwoFaOtp("");
        }}
        title={
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#B2A4FF]/10 flex items-center justify-center text-[#B2A4FF]">
              <Zap size={18} />
            </div>
            <span className="font-black uppercase tracking-tight">
              Authorization Required
            </span>
          </div>
        }
        description={
          <span className="text-[#555] text-[10px] font-bold uppercase tracking-widest pl-1">
            Validating Identity Terminal
          </span>
        }
        maxWidth="max-w-sm"
      >
        <div className="space-y-6 pt-2">
          {/* Email OTP */}
          {isEmailOtpEnabled && (
            <div className="space-y-3">
              <Label className="text-[10px] font-black text-[#555] uppercase tracking-widest pl-1">
                Email One-Time Password
              </Label>
              <div className="relative">
                <input
                  value={emailOtp}
                  onChange={(e) =>
                    setEmailOtp(e.target.value.replace(/\D/g, ""))
                  }
                  maxLength={6}
                  placeholder="6-DIGIT CODE"
                  className="w-full bg-black/20 border border-white/10 text-white rounded-xl h-14 px-4 focus:border-[#B2A4FF]/50 transition-all font-mono text-center tracking-[1em] placeholder:tracking-normal placeholder:font-sans placeholder:text-xs"
                  disabled={uploadLoading}
                />
              </div>
            </div>
          )}

          <div className="flex gap-3">
            {isEmailOtpEnabled && (
              <Button
                type="button"
                variant="outline"
                onClick={() => sendEmailOtp(true)}
                disabled={loadingOTPToken}
                className="flex-1 h-12 rounded-xl border-white/10 hover:bg-white/5 text-white/60 text-[10px] font-black uppercase tracking-widest transition-all"
              >
                {loadingOTPToken ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Resend"
                )}
              </Button>
            )}

            <Button
              type="button"
              onClick={handleSubmitOtpModal}
              disabled={
                uploadLoading || (isEmailOtpEnabled && emailOtp.length !== 6)
              }
              variant="premium"
              className="flex-1 h-12 rounded-xl text-xs font-black"
            >
              {uploadLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "AUTHORIZE"
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
