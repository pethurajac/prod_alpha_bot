import { useMemo } from "react";
import { useAppSelector } from "../store/hooks";
import { selectAuth } from "../store/slices/authSlice";
import { PublicRoutes } from "./PublicRoutes";
import { CentralizedRoutes } from "./CentralizedRoutes";
import { DecentralizedRoutes } from "./DecentralizedRoutes";
import VerifyOtp from "../pages/OtpVerification";

export function AppRoutes() {
  const { loggedIn, userType } = useAppSelector(selectAuth);

  const flatUserType = useMemo(() => {
    return Array.isArray(userType)
      ? userType.flat(Infinity)
      : userType
      ? [userType]
      : [];
  }, [userType]);

  // Not logged in → public pages
  if (!loggedIn) return <PublicRoutes />;

  // Logged in but userType not assigned yet → Verify OTP page
  if (loggedIn && flatUserType.length === 0) {
    return <VerifyOtp />;
  }

  // After OTP completed → redirect based on type
  if (flatUserType.includes("centralized")) {
    return <CentralizedRoutes />;
  }

  if (flatUserType.includes("decentralized")) {
    return <DecentralizedRoutes />;
  }

  // Fallback - keep user in VerifyOtp
  return <VerifyOtp />;
}
