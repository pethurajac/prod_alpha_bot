import { useState } from "react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  disableOtpApi,
  getProfile,
  sendEnableOtpApi,
  sendTabStatusOtp,
  verifyEmailOtpApi,
} from "../store/slices/authThunks";
import { Button } from "./ui/Button1";
import { Input } from "./ui/input";
import { Label } from "./ui/label1";
import Modal from "./ui/Modal";
import { Loader2 } from "lucide-react";
import { TwoFactorVerifyModal } from "./TwoFactorVerifyModal";

interface EmailVerifyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EmailVerifyModal({ open, onOpenChange }: EmailVerifyModalProps) {
  const dispatch = useAppDispatch();

  const { is2FAEnabled, isEmailOtpEnabled } = useAppSelector((state) => state.auth);
  const [showOtpDialog, setShowOtpDialog] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpType, setOtpType] = useState<"enable" | "disable">("enable");
  const [otpLoading, setOtpLoading] = useState(false);
  const [loadingResend, setLoadingResend] = useState(false);

  // 2FA Modal State
  const [show2FAModal, setShow2FAModal] = useState(false);

  // 2FA Confirmation State
  const [showDisableConfirmation, setShowDisableConfirmation] = useState(false);
  const [disable2FACode, setDisable2FACode] = useState("");
  const [show2FARequirement, setShow2FARequirement] = useState(false);

  /** ----------------------------------------
   * TOGGLE Email OTP (Enable/Disable)
   * ---------------------------------------- */
  const handleToggleEmailOtp = async () => {
    if (!is2FAEnabled) {
      setShow2FARequirement(true);
      return;
    }

    // Both Enable and Disable now require 2FA first
    setDisable2FACode("");
    setShowDisableConfirmation(true);
  };

  /** ----------------------------------------
   * CONFIRM 2FA (Enable or Disable)
   * ---------------------------------------- */
  const handleConfirm2FA = async () => {
    if (!disable2FACode || disable2FACode.length < 6) {
      toast.error("Please enter a valid 6-digit 2FA code");
      return;
    }

    if (isEmailOtpEnabled) {
      await confirmDisableOtp();
    } else {
      await confirmEnableOtp();
    }
  };

  const confirmEnableOtp = async () => {
    try {
      setOtpLoading(true);
      await dispatch(sendEnableOtpApi({ twoFaCode: disable2FACode })).unwrap();

      setOtpType("enable");
      toast.success("OTP sent to your email ✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
      setShowDisableConfirmation(false);
      setShowOtpDialog(true);
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.error || error?.message || "Failed to send OTP";
      toast.error(errorMessage, {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setOtpLoading(false);
    }
  };

  /** ----------------------------------------
   * CONFIRM DISABLE (Call API with 2FA Code)
   * ---------------------------------------- */
  const confirmDisableOtp = async () => {
    if (!disable2FACode || disable2FACode.length < 6) {
      toast.error("Please enter a valid 6-digit 2FA code");
      return;
    }

    try {
      setOtpLoading(true);
      // Pass 2FA code payload
      await dispatch(disableOtpApi({ twoFaCode: disable2FACode })).unwrap();

      setOtpType("disable");
      toast.success("Email OTP send Successfully ✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      // await dispatch(getProfile()).unwrap(); // Refresh user state

      setShowDisableConfirmation(false);
      // setShowOtpDialog(false); // Close OTP dialog if it was open
      setShowOtpDialog(true);

      onOpenChange(false); // Close main modal
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.error || error?.message || "Failed to disable OTP";
      toast.error(errorMessage, {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setOtpLoading(false);
    }
  };

  /** ----------------------------------------
   * VERIFY OTP
   * ---------------------------------------- */
  const handleVerifyOtp = async () => {
    if (!otp || otp.length < 4) {
      toast.error("Please enter a valid OTP");
      return;
    }

    try {
      setOtpLoading(true);

      await dispatch(
        verifyEmailOtpApi({
          otp: otp,
          type: otpType,
        })
      ).unwrap();

      toast.success(
        otpType === "enable"
          ? "Email OTP enabled successfully ✅"
          : "Email OTP disabled successfully ✅"
      );

      await dispatch(getProfile()).unwrap();

      // ✅ Close everything
      setShowOtpDialog(false);
      setOtp("");
      onOpenChange(false);
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.error || error?.message || "Failed to verify OTP";
      toast.error(errorMessage, {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setOtpLoading(false);
    }
  };

  /** ----------------------------------------
   * RESEND OTP
   * ---------------------------------------- */
  const handleResendOtp = async () => {
    setLoadingResend(true);
    try {
      await dispatch(sendTabStatusOtp()).unwrap();
      toast.success("OTP Resent successfully! ✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.error || error?.message || "Failed to resend OTP";
      toast.error(errorMessage, {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setLoadingResend(false);
    }
  };

  /** ----------------------------------------
   * CLOSE OTP MODAL ONLY
   * ---------------------------------------- */
  const handleOtpDialogClose = () => {
    setShowOtpDialog(false);
    setOtp("");
  };

  /** ----------------------------------------
   * CLOSE MAIN MODAL
   * ---------------------------------------- */
  const handleMainDialogClose = () => {
    setShowOtpDialog(false);
    setShow2FARequirement(false);
    setOtp("");
    onOpenChange(false);
  };

  return (
    <>
      {/* ✅ MAIN MODAL */}
      <Modal
        open={open && !showOtpDialog && !showDisableConfirmation}
        onClose={handleMainDialogClose}
        title="Email OTP Authentication"
        description={
          isEmailOtpEnabled
            ? "Email OTP is currently enabled. Secure your account with email-based OTP."
            : "Email OTP is currently disabled. Enable it for an extra layer of security."
        }
        maxWidth="max-w-md"
      >
        <div className="space-y-6">
          {show2FARequirement ? (
            // ✅ Show 2FA Requirement Message (Triggered after interaction)
            <>
              <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4 space-y-3">
                <p className="font-medium text-yellow-200">2FA Authentication Required</p>
                <p className="text-sm text-yellow-200/80">
                  To ensure the highest security for your account, please enable Two-Factor Authentication (2FA)
                  via Google Authenticator before activating Email OTP.
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  onClick={() => {
                    setShow2FARequirement(false);
                    onOpenChange(false);
                    setShow2FAModal(true);
                  }}
                  className="flex-1"
                >
                  Enable 2FA Now
                </Button>

                <Button
                  type="button"
                  onClick={() => setShow2FARequirement(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Go Back
                </Button>
              </div>
            </>
          ) : (
            // ✅ Show Email OTP Controls (Initially shown regardless of 2FA state)
            <>
              <div className="rounded-lg border p-4 space-y-4">
                <div className="space-y-1">
                  <p className="font-medium">Email OTP Verification</p>
                  <p className="text-sm text-muted-foreground">
                    {isEmailOtpEnabled
                      ? "Email OTP is currently enabled on your account"
                      : "Enable Email OTP for an extra layer of security"}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm font-medium">Status:</span>
                  <span
                    className={`text-sm font-semibold ${isEmailOtpEnabled ? "text-green-600" : "text-gray-500"
                      }`}
                  >
                    {isEmailOtpEnabled ? "Enabled" : "Disabled"}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  onClick={handleToggleEmailOtp}
                  disabled={otpLoading}
                  className="flex-1"
                  variant={isEmailOtpEnabled ? "destructive" : "default"}
                >
                  {otpLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {otpLoading
                    ? "Processing..."
                    : isEmailOtpEnabled
                      ? "Disable Email OTP"
                      : "Enable Email OTP"}
                </Button>

                <Button
                  type="button"
                  onClick={handleMainDialogClose}
                  variant="outline"
                  className="flex-1"
                  disabled={otpLoading}
                >
                  Cancel
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* ✅ OTP VERIFICATION MODAL */}
      <Modal
        open={showOtpDialog}
        onClose={handleOtpDialogClose}
        title="Verify OTP"
        description="Enter the OTP sent to your email."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="otp">Enter OTP</Label>
            <Input
              id="otp"
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              disabled={otpLoading}
              maxLength={6}
            />
          </div>

          <div className="flex gap-3">
            <Button
              type="button" // ✅ IMPORTANT
              onClick={handleVerifyOtp}
              disabled={otpLoading}
              className="flex-1"
            >
              {otpLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {otpLoading ? "Verifying..." : "Verify OTP"}
            </Button>

            <Button
              type="button" // ✅ IMPORTANT
              onClick={handleOtpDialogClose}
              variant="outline"
              className="flex-1"
              disabled={otpLoading}
            >
              Cancel
            </Button>
          </div>

          <div className="flex justify-center items-center mt-2">
            <p
              onClick={handleResendOtp}
              className={`text-sm cursor-pointer transition ${loadingResend
                ? "text-gray-400 cursor-not-allowed"
                : "text-blue-500 hover:text-blue-600 hover:underline"
                }`}
            >
              {loadingResend ? "Resending..." : "Resend OTP"}
            </p>
          </div>
        </div>
      </Modal>

      {/* ✅ 2FA CONFIRMATION MODAL */}
      <Modal
        open={showDisableConfirmation}
        onClose={() => setShowDisableConfirmation(false)}
        title={isEmailOtpEnabled ? "Confirm Disable Email OTP" : "Confirm Enable Email OTP"}
        description="Enter your 2FA code to authorize this action."
        maxWidth="max-w-md"
      >
        <div className="space-y-4 py-4">
          <Label>Authenticator Code (2FA)</Label>
          <Input
            type="text"
            maxLength={6}
            value={disable2FACode}
            onChange={(e) => {
              const numericValue = e.target.value.replace(/\D/g, "");
              setDisable2FACode(numericValue);
            }}
            placeholder="Enter 6-digit code"
            disabled={otpLoading}
          />

          <div className="flex gap-3">
            <Button
              type="button"
              onClick={handleConfirm2FA}
              className="flex-1"
              variant={isEmailOtpEnabled ? "destructive" : "default"}
              disabled={otpLoading || disable2FACode.length < 6}
            >
              {otpLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEmailOtpEnabled ? "Confirm Disable" : "Confirm & Send OTP"}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => setShowDisableConfirmation(false)}
              className="flex-1"
              disabled={otpLoading}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* ✅ 2FA MODAL */}
      <TwoFactorVerifyModal
        open={show2FAModal}
        onClose={() => setShow2FAModal(false)}
      />
    </>
  );
}
