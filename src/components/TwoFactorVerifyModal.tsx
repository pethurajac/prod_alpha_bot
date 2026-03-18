import { useState } from "react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  getProfile,
} from "../store/slices/authThunks";
import {
  disable2FA,
  enable2FA,
  verifyEnable2FA,
  getuser
} from "../store/slices/authThunks";
import { Button } from "./ui/Button1";
import { Input } from "./ui/input";
import { Label } from "./ui/label1";
import Modal from "./ui/Modal";
import { Loader2 } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";

interface TwoFactorVerifyModalProps {
  open: boolean;
  onClose: () => void;
}

export function TwoFactorVerifyModal({ open, onClose }: TwoFactorVerifyModalProps) {
  const dispatch = useAppDispatch();
  const { is2FAEnabled, user } = useAppSelector((state) => state.auth);
  const [twoFASecret, setTwoFASecret] = useState<{
    otpauth_url: string;
    base32: string;
  } | null>(null);

  const [showEnableModal, setShowEnableModal] = useState(false);
  const [showDisableModal, setShowDisableModal] = useState(false);

  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);



  // ✅ enable2FA => show QR modal
  const handleEnable2FA = async () => {
    try {
      setLoading(true);

      const res = await dispatch(enable2FA()).unwrap();

      if (!res?.result?.otpauth_url || !res?.result?.base32) {
        throw new Error("Invalid 2FA response from server");
      }

      setTwoFASecret({
        otpauth_url: res.result.otpauth_url,
        base32: res.result.base32,
      });

      setToken("");
      setShowEnableModal(true);

      toast.success(res.message || "2FA secret generated!✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
    } catch (error: any) {
      toast.error(error?.message || error || error?.response?.data?.message || error?.response?.data?.errors || error?.response?.data?.error || "Failed to enable 2FA");
    } finally {
      setLoading(false);
    }
  };

  // ✅ open disable OTP modal
  const handleOpenDisableModal = () => {
    setToken("");
    setTwoFASecret(null);
    setShowDisableModal(true);
  };

  // ✅ verify enable OTP
  const handleVerifyEnableOtp = async () => {
    if (!token || token.length < 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    try {
      setLoading(true);

      await dispatch(verifyEnable2FA({ token })).unwrap();
      toast.success("2FA enabled successfully ✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      await dispatch(getProfile()).unwrap();

      setShowEnableModal(false);
      setToken("");
      setTwoFASecret(null);
      onClose();
    } catch (error: any) {
      toast.error(error?.message || error || error?.response?.data?.message || error?.response?.data?.errors || error?.response?.data?.error || "Failed to verify enable OTP");
    } finally {
      setLoading(false);
    }
  };

  // ✅ verify disable OTP
  const handleVerifyDisableOtp = async () => {
    if (!token || token.length < 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    try {
      setLoading(true);

      await dispatch(disable2FA({ token })).unwrap();
      toast.success("2FA disabled successfully ✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      await dispatch(getuser()).unwrap();

      setShowDisableModal(false);
      setToken("");
      onClose();
    } catch (error: any) {
      toast.error(error?.message || error || error?.response?.data?.message || error?.response?.data?.errors || error?.response?.data?.error || "Failed to verify disable OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleCopySecret = async () => {
    if (!twoFASecret?.base32) return;
    try {
      await navigator.clipboard.writeText(twoFASecret.base32);
      toast.success("Secret copied ✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
    } catch {
      toast.error("Copy failed");
    }
  };

  const closeAll = () => {
    setShowEnableModal(false);
    setShowDisableModal(false);
    setToken("");
    setTwoFASecret(null);
    onClose();
  };

  return (
    <>
      {/* MAIN MODAL */}
      <Modal
        open={open && !showEnableModal && !showDisableModal}
        onClose={closeAll}
        title="Two-Factor Authentication"
        description="Secure your account with 2FA"
        maxWidth="max-w-md"
      >
        <div className="space-y-6">
          <div className="rounded-lg border p-4 space-y-3">
            <p className="font-medium">Two-Factor Authentication</p>

            <div className="flex justify-between text-sm">
              <span>Status:</span>
              <span className={is2FAEnabled ? "text-green-500" : "text-gray-400"}>
                {is2FAEnabled ? "Enabled" : "Disabled"}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            {!is2FAEnabled ? (
              <Button type="button" onClick={handleEnable2FA} disabled={loading} className="flex-1">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enable 2FA
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleOpenDisableModal}
                disabled={loading}
                className="flex-1"
                variant="destructive"
              >
                Disable 2FA
              </Button>
            )}

            <Button type="button" onClick={closeAll} variant="outline" className="flex-1">
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* ENABLE MODAL */}
      <Modal
        open={showEnableModal}
        onClose={() => {
          setShowEnableModal(false);
          setToken("");
          setTwoFASecret(null);
        }}
        title="Setup 2FA"
        description="Scan QR Code then enter OTP"
        maxWidth="max-w-md"
      >
        <div className="space-y-5">
          {twoFASecret && (
            <>
              <div className="flex justify-center bg-white p-4 rounded-lg">
                <QRCodeCanvas
                  value={twoFASecret.otpauth_url}
                  size={240}
                  level={"H"}
                  includeMargin={true}
                  imageSettings={{
                    src: "/img/logo.png", // Optional: Add app logo if available, or remove this line
                    x: undefined,
                    y: undefined,
                    height: 24,
                    width: 24,
                    excavate: true,
                  }}
                />
              </div>

              <div className="rounded-md border p-3 space-y-2">
                <p className="text-xs text-gray-400">Secret Key</p>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-mono break-all">{twoFASecret.base32}</p>
                  <Button type="button" variant="outline" onClick={handleCopySecret}>
                    Copy
                  </Button>
                </div>
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="enableOtp">Enter OTP</Label>
            <Input
              id="enableOtp"
              type="text"
              placeholder="Enter 6-digit OTP"
              value={token}
              onChange={(e) => setToken(e.target.value.replace(/\D/g, ""))}
              maxLength={6}
              disabled={loading}
            />
          </div>

          <Button type="button" onClick={handleVerifyEnableOtp} disabled={loading} className="w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Verify & Enable
          </Button>
        </div>
      </Modal>

      {/* DISABLE MODAL */}
      <Modal
        open={showDisableModal}
        onClose={() => {
          setShowDisableModal(false);
          setToken("");
        }}
        title="Disable 2FA"
        description="Enter OTP to disable"
        maxWidth="max-w-md"
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="disableOtp">Enter OTP</Label>
            <Input
              id="disableOtp"
              type="text"
              placeholder="Enter 6-digit OTP"
              value={token}
              onChange={(e) => setToken(e.target.value.replace(/\D/g, ""))}
              maxLength={6}
              disabled={loading}
            />
          </div>

          <Button
            type="button"
            onClick={handleVerifyDisableOtp}
            disabled={loading}
            className="w-full"
            variant="destructive"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Verify & Disable
          </Button>
        </div>
      </Modal>
    </>
  );
}
