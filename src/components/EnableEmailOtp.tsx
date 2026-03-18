import { useState } from "react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  setViewingOwnProfile,
} from "../store/slices/authSlice";
import {
  getuser,
  sendEnableOtpApi,
  verifyEmailOtpApi,
  disableOtpApi,
  verifyTabStatusVerifyOtp,
} from "../store/slices/authThunks";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Shield, Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface EnableEmailOtpProps {
  isEnabled: boolean;
  mode: "enable" | "disable";
  onEnabled?: () => void;
  onCancel?: () => void;
}

export const EnableEmailOtp = ({ isEnabled, mode, onEnabled, onCancel }: EnableEmailOtpProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate()
  const { loading } = useAppSelector((state) => state.auth);

  const [showOtpDialog, setShowOtpDialog] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const handleEnableOtp = () => {
    dispatch(setViewingOwnProfile(true));
    // setShowOtpDialog(true);
  }
  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      return toast.error("Enter valid 6-digit OTP");
    }

    setOtpLoading(true);

    try {
      const result: any = await dispatch(
        verifyEmailOtpApi({
          otp: otp,
          type: "enable", // ONLY "enable" is accepted
        })
      ).unwrap();

      toast.success(result?.message || "Email OTP enabled!✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
      await dispatch(getuser());

      setShowOtpDialog(false);
      setOtp("");

      onEnabled?.();
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.error || error?.message || "Invalid OTP";
      toast.error(errorMessage, {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setOtpLoading(false);
    }
  };
  const handleDirectSwitch = () => {
    const auth = localStorage.getItem("auth");
    let userType = null
    if (auth) {
      const parsed = JSON.parse(auth);
      userType = parsed?.userType?.[0] === "centralized" ? "decentralized" : "centralized";
    }
    const data = {
      otp: "",
      status: userType
    }
    try {
      dispatch(verifyTabStatusVerifyOtp(data)).unwrap();
      localStorage.setItem("auth", JSON.stringify({
        ...JSON.parse(localStorage.getItem("auth") || "{}"),
        withoutOtp: true
      }))
      dispatch(getuser());
      toast.success("User type switched successfully!✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
    } catch (error) {
      toast.error("Failed to switch user type")
    }
  }
  // ----------------------------------------------------
  // HANDLE ENABLE OTP: send OTP first
  // ----------------------------------------------------
  // const handleEnableOtp = async () => {
  //   setOtpLoading(true);
  //   try {
  //     const result = await dispatch(sendEnableOtpApi()).unwrap();

  //     toast.success(result?.message || "OTP sent to your email!");
  //     navigate(`/layout-otp?type=${newType}`);

  //   } catch (error: any) {
  //     toast.error(error || "Failed to send OTP");
  //   } finally {
  //     setOtpLoading(false);
  //   }
  // };

  // ----------------------------------------------------
  // HANDLE VERIFY OTP → enable OTP
  // ----------------------------------------------------

  // ----------------------------------------------------
  // HANDLE DISABLE OTP: no OTP, no dialog
  // ----------------------------------------------------
  // const handleDisableOtp = async () => {
  //   setOtpLoading(true);
  //   try {
  //     const result = await dispatch(disableOtpApi()).unwrap();

  //     toast.success(result?.message || "Email OTP disabled!");
  //     await dispatch(getuser());

  //     onEnabled?.();
  //   } catch (error: any) {
  //     toast.error(error || "Failed to disable OTP");
  //   } finally {
  //     setOtpLoading(false);
  //   }
  // };

  return (
    <>
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/20 rounded-lg">
              <Shield className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <CardTitle className="text-white">Email OTP Verification</CardTitle>
              <CardDescription className="text-gray-400">
                Secure your account using email OTP
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex sm:flex-row gap-2 flex-col items-center justify-center sm:justify-between">
            {/* status badge */}
            {/* <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
                isEnabled ? "bg-green-600/20 text-green-400" : "bg-gray-700 text-gray-400"
              }`}
            >
              {isEnabled ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              {isEnabled ? "Enabled" : "Disabled"}
            </div> */}
            {mode === "enable" && !isEnabled && (
              <Button
                onClick={handleDirectSwitch}
                disabled={loading || otpLoading}
                className="bg-gray-600 hover:bg-gray-700 w-full sm:w-fit"
              >
                Continue Without OTP
              </Button>
            )}
            {/* BUTTON LOGIC */}
            {mode === "enable" && !isEnabled && (
              <Button
                onClick={() => dispatch(setViewingOwnProfile(true))}
                disabled={loading || otpLoading}
                className="bg-blue-600 hover:bg-blue-700 w-full sm:w-fit "
              >
                Enable OTP
              </Button>

            )}

            {/* {mode === "disable" && isEnabled && (
              <Button
                onClick={handleDisableOtp}
                disabled={loading || otpLoading}
                className="bg-red-600 hover:bg-red-700"
              >
                Disable OTP
              </Button>
            )} */}
          </div>

          {onCancel && (
            <div className="mt-4 flex">
              <Button variant="outline" onClick={onCancel} className="flex-1">
                Cancel
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* OTP Dialog for enabling */}
      {/* <Dialog open={showOtpDialog} onOpenChange={setShowOtpDialog}>
        <DialogContent className="bg-gray-800 text-white">
          <DialogHeader>
            <DialogTitle>Verify Email OTP</DialogTitle>
            <DialogDescription>Enter the OTP sent to your email.</DialogDescription>
          </DialogHeader>

          <Input
            type="text"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            className="bg-gray-700 text-center text-xl tracking-widest"
            placeholder="123456"
          />

          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowOtpDialog(false)}>
              Cancel
            </Button>

            <Button
              onClick={handleVerifyOtp}
              disabled={otp.length !== 6}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Verify
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog> */}
    </>
  );
};
