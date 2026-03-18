import { Mail, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { authApi } from "../services/api";
import logo from "../../Public/Images/logo.png";
export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast.error("Please enter your email address", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
      return;
    }
    try {
      setLoading(true);
      const response = await authApi.forgotPassword(email);
      toast(response?.message);
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        "Failed to send reset link. Please try again.";
      toast.error(errorMessage, {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setLoading(false);
      setEmail("");
    }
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
            Welcome Back, Trader
          </h1>
          <p className="text-[#888] text-[15px] max-w-sm mx-auto leading-relaxed">
            Recover your access and get back to managing your market-making
            strategies.
          </p>
        </div>

        {/* Reset Pwd Card */}
        <div className="w-full bg-[#0a0a0a]/80 backdrop-blur-xl rounded-[20px] border border-white/5 p-6 sm:p-8 shadow-2xl relative">
          <div className="mb-8 text-center">
            <h2 className="text-lg font-medium text-white mb-2 shadow-sm">
              Forgot Password
            </h2>
            <p className="text-[13px] text-[#888]">
              Enter your email address and we'll send you instructions to reset
              your password.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Input */}
            <div>
              <label className="block text-[13px] font-medium text-[#888] mb-2 px-1">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors group-focus-within:text-[#B2A4FF]">
                  <Mail className="w-[18px] h-[18px] text-[#555]" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full h-12 pl-12 pr-4 bg-[#161618] border border-white/5 rounded-xl text-white placeholder-[#444] text-[14px] focus:outline-none focus:ring-1 focus:ring-[#B2A4FF]/50 focus:border-[#B2A4FF]/50 transition-all shadow-inner"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-gradient-to-r from-[#D4CCFF] to-[#B2A4FF] hover:from-[#c5bbff] hover:to-[#a08fff] text-[15px] text-black font-medium rounded-[10px] transition-all shadow-[0_0_20px_rgba(178,164,255,0.3)] disabled:opacity-50 disabled:cursor-not-allowed border-0 relative overflow-hidden group"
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
                {loading ? "Sending..." : "Send Reset Link"}
              </span>
            </Button>
          </form>

          {/* Back to Login */}
          <div className="mt-8 text-center flex justify-center">
            <button
              onClick={() => navigate("/login")}
              className="text-[13px] text-[#888] hover:text-[#B2A4FF] transition-colors flex items-center gap-2 group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transform group-hover:-translate-x-1 transition-transform" />
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
