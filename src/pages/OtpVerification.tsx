import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  loginSuccess,
  selectAuth,
  setLoggedIn,
  setUserType,
} from "../store/slices/authSlice";
import {
  checkUser,
  getProfile,
  resendOtp,
  verifyOtp,
  verifyLogin2FA,
} from "../store/slices/authThunks";
import { initializeUser } from "../store/slices/authSlice";
import logo from "../../Public/Images/logo.png";
const VerifyOtp: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector(selectAuth);

  const email = location.state?.email;
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [loadingResend, setLoadingResend] = useState(false);

  // Unified Flow States
  const [step, setStep] = useState<"EMAIL" | "2FA">(
    location.state?.code === "2FA_REQUIRED" ? "2FA" : "EMAIL",
  );
  const [tempToken, setTempToken] = useState<string>(
    location.state?.tempToken || "",
  );

  const handleOtpChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
  ) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("Text").trim();

    if (/^\d{6}$/.test(pastedData)) {
      const digits = pastedData.split("");
      setOtp(digits);
      const lastInput = document.getElementById("otp-5");
      lastInput?.focus();
    } else {
      toast.error("Please paste a valid 6-digit OTP");
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const fetchUserDetails = async (): Promise<void> => {
    try {
      const resultAction = await dispatch(checkUser()).unwrap();
      if (resultAction?.loggedIn && resultAction?.user) {
        dispatch(setLoggedIn(resultAction.loggedIn));

        const userProfile = await dispatch(getProfile()).unwrap();

        const rawType = userProfile.type;
        const defaultType = userProfile.default;
        let userType: ("centralized" | "decentralized" | "user")[] = [];

        if (Array.isArray(rawType)) {
          if (rawType?.length === 1) {
            userType = [rawType[0]];
          } else if (rawType?.length >= 2) {
            if (defaultType && rawType.includes(defaultType)) {
              userType = [defaultType];
            } else {
              try {
                userType = [rawType[0]];
              } catch (typeError) {
                userType = [rawType[0]];
              }
            }
          }
        } else if (typeof rawType === "string") {
          userType = [rawType as any];
        }

        dispatch(setUserType([userProfile.default] as any));
        dispatch(
          loginSuccess({
            token: "",
            userType,
            role: userProfile.role,
          }),
        );

        await dispatch(initializeUser({ navigate }));

        if (userType.includes("decentralized")) {
          navigate("/decentralized", { replace: true });
        } else if (userType.includes("centralized")) {
          navigate("/", { replace: true });
        }
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to fetch user details", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpValue = otp.join("");

    if (otpValue?.length !== 6) {
      toast.error("Please enter a 6-digit OTP");
      return;
    }

    try {
      if (step === "EMAIL") {
        await dispatch(verifyOtp({ email, otp: otpValue }))
          .unwrap()
          .then((response: any) => {
            if (
              response?.code === "2FA_REQUIRED" ||
              response?.message === "2FA_REQUIRED"
            ) {
              const tToken = response.tempToken;
              if (tToken) {
                setTempToken(tToken);
                setStep("2FA");
                setOtp(Array(6).fill(""));
                toast.info("Please enter your 2FA code");
              } else {
                toast.error("2FA required but missing token");
              }
              return;
            }

            localStorage.setItem("token", response?.token);
            dispatch(
              loginSuccess({
                token: response?.token,
                userType: [],
                role: "",
              }),
            );
            fetchUserDetails();
            toast.success("Verified successfully!", {
              style: { backgroundColor: "#16a34a", color: "white" },
            });
          })
          .catch((err: any) => {
            if (
              err?.code === "2FA_REQUIRED" ||
              err?.message === "2FA_REQUIRED"
            ) {
              const tToken = err.tempToken;
              if (tToken) {
                setTempToken(tToken);
                setStep("2FA");
                setOtp(Array(6).fill(""));
                toast.info("Please enter your 2FA code");
              } else {
                toast.error("2FA required but missing token");
              }
              return;
            }
            throw err;
          });
      } else {
        await dispatch(
          verifyLogin2FA({
            tempToken,
            twoFAToken: otpValue,
          }),
        ).unwrap();

        fetchUserDetails();
        toast.success("2FA Verified successfully!✅", {
          style: { backgroundColor: "#16a34a", color: "white" },
        });
      }
    } catch (err: any) {
      toast.error(err?.message || "Verification failed. Please try again.");
    }
  };

  const handleResendOtp = async () => {
    setLoadingResend(true);
    try {
      const result = await dispatch(
        resendOtp({
          email,
        }),
      ).unwrap();
      result?.success
        ? toast.success(result?.message || "OTP Resent successfully!", {
            style: { backgroundColor: "#16a34a", color: "white" },
          })
        : toast.error(result?.message || "Something went wrong!");
    } catch (err: any) {
      toast.error(err || "OTP Send failed. Please try again.");
    } finally {
      setLoadingResend(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col md:flex-row font-sans">
      {/* Left Side (Hidden on mobile) */}
      <div className="hidden md:flex md:w-1/2 flex-col justify-between p-12 bg-[#09090b] relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#B2A4FF]/5 blur-[120px] rounded-full pointer-events-none"></div>

        <div className="relative z-10 flex justify-center mt-4">
          <div className="flex items-center gap-2">
            <span className="text-white font-bold text-xl tracking-wide flex items-center gap-3">
              <img src={logo} alt="" className="w-6 h-6" />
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

          <style>{`
            @keyframes antennaMove {
              0% { transform: rotate(-8deg); }
              50% { transform: rotate(8deg); }
              100% { transform: rotate(-8deg); }
            }
            .animate-antenna {
              transform-origin: bottom center;
              animation: antennaMove 2s ease-in-out infinite;
            }
          `}</style>
        </div> */}

        <div className="-mb-4 relative z-10">
          <h2 className="text-[#888] text-3xl font-medium leading-[1.4]">
            Secure Verification.
            <br />
            Protecting Your Assets.{" "}
            <span className="text-[#B2A4FF]">Always.</span>
          </h2>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 relative overflow-hidden bg-black">
        {/* Animated Sunlight Rays */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
          {/* Broad central glow */}
          <div className="absolute -top-[10%] left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-b from-[#B2A4FF]/10 to-transparent blur-[120px] rounded-full pointer-events-none"></div>

          {/* Sunlight Rays */}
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
              Access your dashboard and manage your market-making strategies in
              real time.
            </p>
          </div>

          {/* OTP Card */}
          <div className="w-full bg-[#0a0a0a]/80 backdrop-blur-xl rounded-[20px] border border-white/5 p-6 sm:p-8 shadow-2xl relative">
            <div className="mb-8 text-center">
              <h2 className="text-lg font-medium text-white mb-2 shadow-sm">
                {step === "EMAIL" ? "Verify Email OTP" : "Authenticator Code"}
              </h2>
              <p className="text-[13px] text-[#888]">
                {step === "EMAIL" ? (
                  <>
                    We've sent a 6-digit code to{" "}
                    <span className="text-white">{email}</span>
                  </>
                ) : (
                  "Enter the 6-digit code from your Authenticator App"
                )}
              </p>
            </div>

            <form
              onSubmit={handleVerify}
              className="flex flex-col items-center"
            >
              <div className="flex justify-center gap-2 sm:gap-4 mb-8">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    name={`otp-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(e, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onPaste={handlePaste}
                    className="w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-semibold bg-[#161618] border border-white/5 rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-[#B2A4FF]/50 focus:border-[#B2A4FF]/50 transition-all shadow-inner"
                  />
                ))}
              </div>

              {/* Timer and Resend Row */}
              <div className="w-full flex justify-between items-center mb-6 px-1">
                <span className="text-[13px] text-[#888]">00:30 sec</span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loadingResend}
                  className="text-[13px] text-[#888] hover:text-[#B2A4FF] transition-colors"
                >
                  Didn't Receive a code?{" "}
                  <span className="text-[#B2A4FF]">Resend</span>
                </button>
              </div>

              <Button
                type="submit"
                variant="premium"
                size="lg"
                loading={loading}
                loadingText="Verifying..."
                className="w-full"
              >
                {step === "EMAIL" ? "Verify OTP" : "Submit 2FA"}
              </Button>
            </form>

            <button
              onClick={() => navigate("/login")}
              className="w-full mt-6 text-[13px] text-gray-500 hover:text-gray-300 transition-colors text-center"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
