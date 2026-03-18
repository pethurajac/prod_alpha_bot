import React, { useState } from "react";
import { Eye, EyeClosed, Lock } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "../services/api";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import logo from "../../Public/Images/logo.png";
const ResetPassword = () => {
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false); // ⬅️ loader state
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      toast.error("Please fill out all fields.", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match!", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
      return;
    }

    try {
      setLoading(true); // start loader

      await authApi.resetPassword({ token, password: confirmPassword });
      toast.success("Password reset successful!", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
      navigate("/login");
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        // "Password Reset failed. Please try again.";
        "Please enter a strong password with uppercase, lowercase, number, and special character.";

      toast.error(errorMessage, {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setLoading(false); // stop loader
    }
  };
  const validatePassword = (pwd: string) => {
    if (pwd.length < 8) return "Password must be at least 8 characters long";
    if (!/[A-Z]/.test(pwd))
      return "Password must include at least one uppercase letter";
    if (!/[a-z]/.test(pwd))
      return "Password must include at least one lowercase letter";
    if (!/[0-9]/.test(pwd)) return "Password must include at least one number";
    if (!/[!@#$%^&*(),.?\":{}|<>]/.test(pwd))
      return "Password must include at least one special character";
    return ""; // Valid
  };

  const handleInput = (setter: any, value: string) => {
    if (value.includes(" ")) return; // block space

    const err = validatePassword(value);
    setError(err);

    setter(value);
  };
  return (
    <div className="min-h-screen bg-black flex flex-col justify-center items-center p-6 sm:p-12 font-sans relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-[#B2A4FF]/10 blur-[120px] rounded-full pointer-events-none z-0"></div>

      <style>{`
        @keyframes particleUp1 {
          0% { top: 110%; transform: translateX(0px) scale(0.5); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { top: -20%; transform: translateX(10px) scale(1.2); opacity: 0; }
        }
        @keyframes particleUp2 {
          0% { top: 110%; transform: translateX(0px) scale(0.8); opacity: 0; }
          20% { opacity: 0.8; }
          80% { opacity: 0.8; }
          100% { top: -20%; transform: translateX(-10px) scale(1); opacity: 0; }
        }
      `}</style>

      <div className="w-full max-w-md relative z-10 flex flex-col items-center">
        {/* Header Logo */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="text-white font-bold text-lg tracking-wide flex items-center gap-3">
            <img src={logo} alt="" className="w-6 h-6" />
            Alpha Bot
          </span>
        </div>

        <div className="mb-8 text-center">
          <h1 className="text-[28px] font-bold text-white mb-3">
            Secure Your Account
          </h1>
          <p className="text-[#888] text-[15px] max-w-sm mx-auto leading-relaxed">
            Please enter your new password below to regain access to your
            trading dashboard.
          </p>
        </div>

        {/* Reset Card */}
        <div className="w-full bg-[#0a0a0a]/80 backdrop-blur-xl rounded-[20px] border border-white/5 p-6 sm:p-8 shadow-2xl relative">
          <div className="mb-8 text-center">
            <h2 className="text-lg font-medium text-white mb-2 shadow-sm">
              Reset Password
            </h2>
            <p className="text-[13px] text-[#888]">
              Create a strong password to protect your assets and strategies.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* New Password */}
            <div>
              <label className="block text-[13px] font-medium text-[#888] mb-2 px-1">
                New Password
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors group-focus-within:text-[#B2A4FF]">
                  <Lock className="w-[18px] h-[18px] text-[#555]" />
                </div>
                <input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => handleInput(setNewPassword, e.target.value)}
                  onKeyDown={(e) => e.key === " " && e.preventDefault()}
                  placeholder="Enter new password"
                  className="w-full h-12 pl-12 pr-12 bg-[#161618] border border-white/5 rounded-xl text-white placeholder-[#444] text-[14px] focus:outline-none focus:ring-1 focus:ring-[#B2A4FF]/50 focus:border-[#B2A4FF]/50 transition-all shadow-inner"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] hover:text-[#B2A4FF] transition-colors"
                >
                  {showNew ? <EyeClosed size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-[13px] font-medium text-[#888] mb-2 px-1">
                Confirm Password
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors group-focus-within:text-[#B2A4FF]">
                  <Lock className="w-[18px] h-[18px] text-[#555]" />
                </div>
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) =>
                    handleInput(setConfirmPassword, e.target.value)
                  }
                  onKeyDown={(e) => e.key === " " && e.preventDefault()}
                  placeholder="Confirm new password"
                  className="w-full h-12 pl-12 pr-12 bg-[#161618] border border-white/5 rounded-xl text-white placeholder-[#444] text-[14px] focus:outline-none focus:ring-1 focus:ring-[#B2A4FF]/50 focus:border-[#B2A4FF]/50 transition-all shadow-inner"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] hover:text-[#B2A4FF] transition-colors"
                >
                  {showConfirm ? <EyeClosed size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-[12px] text-red-500/80 px-1 font-medium leading-relaxed">
                {error}
              </p>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={error || loading}
              className="w-full h-12 bg-gradient-to-r from-[#D4CCFF] to-[#B2A4FF] hover:from-[#c5bbff] hover:to-[#a08fff] text-[15px] text-black font-medium rounded-[10px] transition-all shadow-[0_0_20px_rgba(178,164,255,0.3)] disabled:opacity-50 disabled:cursor-not-allowed border-0 relative overflow-hidden group mt-2"
            >
              {/* Button Particles */}
              <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                <div
                  className="absolute left-[20%] w-1.5 h-1.5 bg-white/80 rounded-full"
                  style={{ animation: "particleUp1 3s infinite linear 0s" }}
                ></div>
                <div
                  className="absolute left-[50%] w-1 h-1 bg-white/60 rounded-full"
                  style={{ animation: "particleUp2 4s infinite linear 1s" }}
                ></div>
                <div
                  className="absolute left-[80%] w-2 h-2 bg-white/70 rounded-full"
                  style={{ animation: "particleUp1 3.5s infinite linear 2s" }}
                ></div>
              </div>

              <span className="relative z-10">
                {loading ? "Updating..." : "Reset Password"}
              </span>
            </Button>
          </form>

          {/* Back to Login */}
          <div className="mt-8 text-center">
            <button
              onClick={() => navigate("/login")}
              className="text-[13px] text-[#888] hover:text-[#B2A4FF] transition-colors"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
