import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
  getuser,
  verifyLogin2FA,
} from "../store/slices/authThunks";
import { initializeUser } from "../store/slices/authSlice";

const TwoFactorAuthPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector(selectAuth);
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [tempToken, setTempToken] = useState<string | null>(null);

  useEffect(() => {
    const token = sessionStorage.getItem("tempToken");
    if (!token) {
      toast.error("Session expired or invalid. Please login again.", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
      navigate("/login");
    } else {
      setTempToken(token);
    }
  }, [navigate]);


  const handleOtpChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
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
      toast.error("Please paste a valid 6-digit code", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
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

        const userProfile = await dispatch(getuser()).unwrap();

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
                const typeResponse = await dispatch(getuser()).unwrap();
                const apiDefault = typeResponse?.default;

                if (apiDefault && rawType.includes(apiDefault)) {
                  userType = [apiDefault];
                } else {
                  userType = [rawType[0]];
                }
              } catch (typeError) {
                console.error("Failed to fetch type details:", typeError);
                userType = [rawType[0]];
              }
            }
          }
        } else if (typeof rawType === "string") {
          userType = [rawType];
        } else {
          console.warn("Unexpected user.type format:", rawType);
        }

        dispatch(setUserType(userType));
        dispatch(
          loginSuccess({
            token: "",
            userType,
            role: userProfile.role,
          })
        );

        await dispatch(initializeUser({ navigate }));

        if (userType.includes("decentralized")) {
          navigate("/decentralized", { replace: true });
        } else if (userType.includes("centralized")) {
          navigate("/", { replace: true });
        }
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to fetch user details",
        {
          style: { backgroundColor: "#dc2626", color: "white" },
        }
      );
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpValue = otp.join("");

    if (otpValue?.length !== 6) {
      toast.error("Please enter a 6-digit code", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
      return;
    }

    if (!tempToken) {
      toast.error("Session expired. Please login again.", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
      navigate("/login");
      return;
    }

    try {
      await dispatch(verifyLogin2FA({ tempToken, twoFAToken: otpValue })).unwrap().then((result: any) => {
        if (result.success) {
          localStorage.setItem("token", result.token);
          sessionStorage.removeItem("tempToken"); // clear temp token
          dispatch(
            loginSuccess({
              token: result.token,
              userType: [],
              role: "",
            })
          );
          fetchUserDetails();
        } else {
          toast.error(result.message || "Invalid 2FA code", {
            style: { backgroundColor: "#dc2626", color: "white" },
          });
        }
      });
    } catch (err: any) {
      toast.error(err?.message || "Verification failed", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
      <div className="bg-gray-800 p-8 rounded-2xl w-full max-w-md shadow-xl">
        <h2 className="text-2xl font-semibold mb-6 text-center">Two-Factor Authentication</h2>

        <p className="text-gray-400 text-sm mb-6 text-center">
          Enter the 6-digit code from your authenticator app.
        </p>

        <form onSubmit={handleVerify} className="flex flex-col items-center">
          <div className="flex justify-center gap-3 mb-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={otp[index]}
                onChange={(e) => handleOtpChange(e, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onPaste={handlePaste}
                className="w-8 h-8 sm:w-12 sm:h-12 text-center text-xl rounded-md bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ))}
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-md font-semibold transition"
          >
            {loading ? "Verifying..." : "Verify"}
          </Button>
          <div className="mt-4 text-center">
            <span
              className="text-gray-400 hover:text-white cursor-pointer text-sm"
              onClick={() => navigate("/login")}
            >
              Back to Login
            </span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TwoFactorAuthPage;
