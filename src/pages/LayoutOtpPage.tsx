import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../store/hooks";
import { verifyTabStatusVerifyOtp, getuser, setUserType } from "../store/slices/authSlice";
import { toast } from "sonner";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";

export default function LayoutOtpPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const targetType = params.get("type") as "centralized" | "decentralized";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!targetType) {
      navigate("/");
    }
  }, [targetType]);

  const handleVerify = async () => {
    if (otp?.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
      return;
    }

    setLoading(true);
    try {
      await dispatch(
        verifyTabStatusVerifyOtp({
          otp: Number(otp) as any,
          status: targetType,
        })
      ).unwrap();

      const updatedUser = await dispatch(getuser()).unwrap();
      dispatch(setUserType([updatedUser.default || targetType]));

      toast.success(`Layout switched to ${targetType}!`, {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      navigate(targetType === "decentralized" ? "/decentralized" : "/", {
        replace: true,
      });
    } catch (error: any) {
      toast.error(error || "Invalid OTP", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-black text-white">
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 max-w-sm w-full">
        <h2 className="text-xl font-bold mb-2">Verify OTP</h2>
        <p className="text-gray-400 mb-4">
          Enter the OTP sent to your email to switch layout.
        </p>

        <Input
          value={otp}
          maxLength={6}
          onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
          className="text-center tracking-widest text-lg bg-gray-700 border-gray-600"
          placeholder="Enter 6-digit OTP"
        />

        <Button
          onClick={handleVerify}
          disabled={loading}
          className="w-full mt-4 bg-blue-600 hover:bg-blue-700"
        >
          Verify & Switch
        </Button>
      </div>
    </div>
  );
}
