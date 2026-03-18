import { Eye, EyeClosed, Lock, Mail } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { clearAuthState, selectAuth } from "../store/slices/authSlice";
import { login, initializeUser } from "../store/slices/authThunks";
import { Button } from "../components/ui/button";
import logo from "../../Public/Images/logo.png";

export interface UserBalance {
  total: number;
  available: number;
  processing: number;
  locked?: number;
}
interface ApiUser {
  _id: string;
  name: string;
  email: string;
  phoneNo: string;
  isEmailVerified: boolean;
  is2FAEnabled: boolean;
  profileImage: string;
  role: string;
  transactionStatus: boolean;
  hasTransactionPin?: string;
  balance: UserBalance;
  createdAt: string;
  referralCode: string;
  lastLogin: string;
  permissions?: string[];
}
interface LoginResponse {
  success: boolean;
  message: string;
  data?: {
    token?: string;
    user?: ApiUser;
  };
}

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { blockError, loading } = useAppSelector(selectAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const result = await dispatch(
        login({
          email,
          password,
        }),
      ).unwrap();

      if (result?.success) {
        toast.success(result?.message || "Login successful!", {
          style: { backgroundColor: "#16a34a", color: "white" },
        });
        // We rely on initializeUser to redirect to the correct dashboard
        // after it validates the user via checkUser()
        await dispatch(initializeUser({ navigate }));
      } else if (result?.code === "ACCOUNT_BLOCKED") {
        // Blocked logic handled by Redux state (blockError) mostly, but we can ensure it shows
        toast.error("Account blocked. Please contact admin.", {
          style: { backgroundColor: "#dc2626", color: "white" },
        });
      } else if (result?.code === "ACCOUNT_LOCKED") {
        toast.error(result.message || "Account locked.", {
          style: { backgroundColor: "#dc2626", color: "white" },
        });
      } else if (result?.code === "EMAIL_OTP_REQUIRED") {
        navigate("/verifyotp", {
          state: { email, code: result.code, tempToken: result.tempToken },
        });
        return;
      } else if (result?.code === "2FA_REQUIRED") {
        navigate("/verifyotp", {
          state: { email, code: result.code, tempToken: result.tempToken },
        });
        return;
      }
      // Note: If success=false, it would have been rejected and caught below, OR we handle it here if it wasn't rejected.
      // Our thunk rejects on !success, so we rely on catch block.
    } catch (err: any) {
      const errorData = err; // err is now the full response data from rejectWithValue
      toast.error(errorData?.message || "Login failed. Please try again.", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    }
  };

  useEffect(() => {
    dispatch(clearAuthState());
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-black flex flex-col md:flex-row font-sans">
      {/* Left Side (Hidden on mobile) */}
      <div className="hidden md:flex md:w-1/2 flex-col justify-between p-12 bg-[#09090b] relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#B2A4FF]/5 blur-[120px] rounded-full pointer-events-none"></div>

        <div className="relative z-10 flex justify-center mt-4">
          <div className="flex items-center gap-2">
            <span className="text-white font-bold text-xl tracking-wide flex items-center gap-3">
              {/* <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#B2A4FF] to-[#BAB3E7] flex items-center justify-center text-xs shadow-lg"> */}
              <img src={logo} alt="" className="w-6 h-6" />
              {/* </span> */}
              Alpha Bot
            </span>
          </div>
        </div>
        <div className="mx-auto mt-3">
          <img src={logo} alt="" className="w-[450px] h-auto" />
        </div>
        {/* <div className="flex-1 flex items-center justify-center ">
          <div className="relative flex flex-col items-center">
            <div className="relative w-80 h-72 bg-[#B2A4FF] rounded-full flex items-center justify-center">
              <div className="absolute -top-14 right-[38%] flex flex-col items-center animate-antenna">
                <div className="w-2 h-12 bg-[#B2A4FF] rounded-full"></div>
                <div className="relative w-9 h-9 bg-[#B2A4FF] rounded-full -mt-1">
                  <div className="absolute top-2 left-2 w-2.5 h-2.5 bg-white/70 rounded-full"></div>
                </div>
              </div>

              <div className="w-64 h-40 bg-[#ECECEC] rounded-full flex items-center justify-center gap-8 relative">
                <div className="w-6 h-6 bg-black rounded-full relative">
                  <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full"></div>
                </div>
                <div className="w-6 h-6 bg-black rounded-full relative">
                  <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full"></div>
                </div>
              </div>

              <div className="absolute bottom-20 left-10 w-14 h-9 bg-[#A999FF] rounded-full opacity-60"></div>
              <div className="absolute bottom-20 right-10 w-14 h-9 bg-[#A999FF] rounded-full opacity-60"></div>

              <div className="absolute top-28 -left-14 w-24 h-20 bg-[#B2A4FF] rounded-full"></div>
              <div className="absolute top-28 -right-14 w-24 h-20 bg-[#B2A4FF] rounded-full"></div>
            </div>

            <div className="flex gap-10 -mt-6">
              <div className="w-20 h-14 bg-[#555] rounded-b-2xl rounded-t-md border-t-4 border-[#333]"></div>
              <div className="w-20 h-14 bg-[#555] rounded-b-2xl rounded-t-md border-t-4 border-[#333]"></div>
            </div>
          </div>

          <style jsx>{`
            @keyframes antennaMove {
              0% {
                transform: rotate(-8deg);
              }
              50% {
                transform: rotate(8deg);
              }
              100% {
                transform: rotate(-8deg);
              }
            }
            .animate-antenna {
              transform-origin: bottom center;
              animation: antennaMove 2s ease-in-out infinite;
            }
          `}</style>
        </div> */}

        <div className="-mb-4 relative z-10 ">
          <h2 className="text-[#888] text-3xl font-medium leading-[1.4]">
            Intelligent Market Making.
            <br />
            Automated. Secure.{" "}
            <span className="text-[#B2A4FF]">Profitable.</span>
          </h2>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 relative overflow-hidden bg-black">
        {/* Animated Light Rays */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
          {/* Broad central glow */}
          <div className="absolute -top-[10%] left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-b from-[#B2A4FF]/10 to-transparent blur-[120px] rounded-full pointer-events-none"></div>

          {/* Animated Sunlight Rays */}
          <div
            className="absolute -top-[10%] w-[12%] h-[120%] bg-gradient-to-b from-white/30 via-white/5 to-transparent blur-[30px] origin-top"
            style={{ animation: "raySweep1 16s linear infinite 0s" }}
          ></div>
          <div
            className="absolute -top-[5%] w-[8%] h-[110%] bg-gradient-to-b from-white/40 via-white/10 to-transparent blur-[20px] origin-top"
            style={{ animation: "raySweep2 14s linear infinite 3s" }}
          ></div>
          <div
            className="absolute -top-[15%] w-[18%] h-[130%] bg-gradient-to-b from-white/25 via-[#B2A4FF]/15 to-transparent blur-[40px] origin-top"
            style={{ animation: "raySweep3 18s linear infinite 1s" }}
          ></div>
          <div
            className="absolute -top-[5%] w-[14%] h-[100%] bg-gradient-to-b from-white/35 via-white/5 to-transparent blur-[35px] origin-top"
            style={{ animation: "raySweep1 15s linear infinite 7s" }}
          ></div>
          <div
            className="absolute -top-[10%] w-[10%] h-[120%] bg-gradient-to-b from-white/25 via-[#B2A4FF]/10 to-transparent blur-[45px] origin-top"
            style={{ animation: "raySweep2 17s linear infinite 9s" }}
          ></div>
        </div>

        <div className="w-full max-w-md relative z-10 flex flex-col items-center">
          {/* Mobile Logo */}
          <div className="md:hidden flex items-center justify-center gap-2 mb-8 mt-4">
            <span className="text-white font-bold text-xl tracking-wide flex items-center gap-3">
              <img src={logo} alt="" className="w-6 h-6" />
              Alpha Bot
            </span>
          </div>

          {/* Desktop Logo above text */}
          <div className="hidden md:flex items-center justify-center gap-2 mb-6">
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
              Access your dashboard and manage your market-making strategies in
              real time.
            </p>
          </div>

          {/* Login Card inside right side */}
          <div className="w-full bg-[#0a0a0a]/80 backdrop-blur-xl rounded-[20px] border border-white/5 p-6 sm:p-8 shadow-2xl relative">
            <div className="mb-6 text-center relative z-10">
              <h2 className="text-lg font-medium text-white shadow-sm">
                Sign in to your account
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
              {/* Email Input */}
              <div>
                <label className="block text-[13px] font-medium text-[#888] mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                    <Mail className="w-4 h-4 text-[#666]" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full pl-11 pr-4 py-3 bg-[#161618] border border-white/5 rounded-xl text-[14px] text-white placeholder-[#666] focus:outline-none focus:ring-1 focus:ring-[#B2A4FF]/50 focus:border-[#B2A4FF]/50 transition-all shadow-inner"
                    required
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-[13px] font-medium text-[#888] mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                    <Lock className="w-4 h-4 text-[#666]" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-11 pr-12 py-3 bg-[#161618] border border-white/5 rounded-xl text-[14px] text-white placeholder-[#666] focus:outline-none focus:ring-1 focus:ring-[#B2A4FF]/50 focus:border-[#B2A4FF]/50 transition-all shadow-inner"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-[#666] hover:text-[#888] transition-colors"
                  >
                    {showPassword ? <EyeClosed size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Forgot Password */}
              <div className="text-right pt-0.5 pb-2">
                <button
                  type="button"
                  onClick={() => navigate("/forgetPassword")}
                  className="text-[13px] text-[#888] hover:text-white transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="premium"
                size="lg"
                loading={loading}
                loadingText="Signing in..."
                className="w-full mt-2 rounded-xl"
              >
                Sign In
              </Button>
            </form>

            {/* Admin Contact Error */}
            {blockError !== null && blockError?.response?.data?.admin && (
              <div className="mt-6 p-4 bg-red-950/20 border border-red-900/30 rounded-xl relative z-10">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="w-6 h-6 rounded-full bg-red-900/30 flex items-center justify-center">
                      <span className="text-red-400 text-sm font-bold">!</span>
                    </div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-gray-300">
                      Please contact Admin for assistance:
                    </p>
                    <a
                      href={`mailto:${blockError.response.data.admin}`}
                      className="text-sm text-[#B2A4FF] hover:text-white break-all transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {blockError.response.data.admin}
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
