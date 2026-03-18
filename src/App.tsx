import { lazy, Suspense, useEffect, useState } from "react";
import { Provider } from "react-redux";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import AddSubuser from "./components/AddSubuser";
import { BotConfigWrapper } from "./components/BotConfigWrapper";
import { NotificationPanel } from "./components/NotificationPanel";
import { SupportScreen } from "./components/SupportScreen";
import Layout from "./components/ui/Layout";
import { Toaster } from "./components/ui/sonner";
import Spinner from "./components/ui/spinner";
import UserBackgroundSettingcen from "./components/UserBackgroundSetting";
import { UserLogSection } from "./components/UserLog";
import DecentralizedAdminManagement from "./Decentralized/components/AdminManagement";
import BotConfiguration from "./Decentralized/components/BotConfiguration";
import DecentralizedBotMonitor from "./Decentralized/components/BotMonitor";
import Dashboard from "./Decentralized/components/Dashboard";
import DecentralizedNotificationPanel from "./Decentralized/components/NotificationPanel";
import RobotDeployment from "./Decentralized/components/RobotDeployment";
import Settings from "./Decentralized/components/Settings";
import TokenApproval from "./Decentralized/components/TokenApproval";
import Trade from "./Decentralized/components/Trade";
import DecentralizedLayout from "./Decentralized/components/ui/layout";
import UserBackgroundSettings from "./Decentralized/components/UserBackgroundSetting";
import UserLog from "./Decentralized/components/UserLog";
import WalletManagement from "./Decentralized/components/WalletManagement";
import DecentralizedWorkSurface from "./Decentralized/components/WorkSurface";
import ForgotPassword from "./pages/ForgotPasswordPage";
import LayoutOtpPage from "./pages/LayoutOtpPage";
import LoginPage from "./pages/LoginPage";
import VerifyOtp from "./pages/OtpVerification";
import ResetPassword from "./pages/ResetPassword";
import TwoFactorAuthPage from "./pages/TwoFactorAuthPage";
import UnauthorizedScreen from "./pages/UnauthorizedScreen";
import APIImportScreen from "./components/APIImportScreen";
import { AppInitializer } from "./router/AppInitializer";
import { ProtectedRoute } from "./router/ProtectedRoute";
import { store } from "./store";
import { useAppSelector } from "./store/hooks";
import { selectAuth } from "./store/slices/authSlice";
import AutoLogout from "./components/AutoLogout";
import AuthSync from "./router/AuthSync";
import BrowserSessionGuard from "./router/BrowserSessionGuard";

// Lazy load heavy components
const ControlPanel = lazy(() => import("./components/ControlPanel"));
const BotList = lazy(() => import("./components/BotList"));
const BotMonitor = lazy(() => import("./components/BotMonitor"));
const WorkSurface = lazy(() => import("./components/WorkSurface"));
const RiskControl = lazy(() => import("./components/RiskControl"));
const DataAnalysis = lazy(() => import("./components/DataAnalysis"));
const TransactionLog = lazy(() => import("./components/TransactionLog"));
const AdminManagement = lazy(() => import("./components/AdminManagement"));

type Screen =
  | "login"
  | "dashboard"
  | "wallets"
  | "approval"
  | "bot-selection"
  | "bot-config"
  | "bot-monitor"
  | "transactions"
  | "trade"
  | "settings"
  | "admin";

function AppRoutes() {
  const navigate = useNavigate();
  const { loggedIn, userType, loading } = useAppSelector(selectAuth);
  const [_currentScreen, setCurrentScreen] = useState<Screen>("login");
  const [selectedBotType] = useState<string>("");

  // Flatten userType to handle arrays properly
  const flatUserType: string[] = Array.isArray(userType)
    ? userType.flat(Infinity)
    : userType
      ? [userType]
      : [];

  const handleStartBot = () => {
    setCurrentScreen("bot-monitor");
  };

  // Handle navigation based on auth state
  useEffect(() => {
    const currentPath = window.location.pathname;
    const publicPaths = [
      "/",
      "/login",
      "/signup",
      "/forgot-password",
      "/reset-password",
      "/verifyotp",
      "/2faverify",
      "/forgetPassword",
      "/api-import",
      "/verify-email",
    ];

    if (loading) return;

    // If logged in and on public page, redirect to appropriate dashboard
    if (
      loggedIn &&
      publicPaths.includes(currentPath) &&
      flatUserType?.length > 0
    ) {
      if (
        flatUserType.includes("centralized") ||
        flatUserType.includes("user")
      ) {
        navigate("/dashboard", { replace: true });
      } else if (flatUserType.includes("decentralized")) {
        navigate("/decentralized", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    }

    // If not logged in and not on a public path, redirect to login
    if (!loggedIn && !publicPaths.includes(currentPath)) {
      navigate("/", { replace: true });
    }
  }, [loggedIn, loading, navigate, flatUserType?.length]);

  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-screen">
          <Spinner />
        </div>
      }
    >
      <Routes>
        {/* Layout OTP page - accessible when logged in */}
        {loggedIn && <Route path="/layout-otp" element={<LayoutOtpPage />} />}

        {/* Not logged in */}
        {!loggedIn ? (
          <>
            <Route path="/" element={<LoginPage />} />
            <Route path="/verifyotp" element={<VerifyOtp />} />
            <Route path="/2faverify" element={<TwoFactorAuthPage />} />
            <Route path="/forgetPassword" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/api-import" element={<APIImportScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        ) : flatUserType?.length === 0 ? (
          // Logged in but userType not loaded yet
          <>
            <Route path="/verifyotp" element={<VerifyOtp />} />
            <Route path="/2faverify" element={<TwoFactorAuthPage />} />
            <Route path="/forgetPassword" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route
              path="*"
              element={
                <div className="flex justify-center items-center h-screen">
                  <Spinner />
                </div>
              }
            />
          </>
        ) : flatUserType.includes("centralized") ? (
          // Centralized Routes
          <>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<ControlPanel />} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/bot-list" element={<BotList />} />
              <Route path="/bot-config/:id" element={<BotConfigWrapper />} />
              <Route path="/bot-monitor" element={<BotMonitor />} />
              <Route path="/work-surface" element={<WorkSurface />} />
              <Route path="/transactions" element={<TransactionLog />} />
              <Route path="/risk-control" element={<RiskControl />} />
              <Route path="/data-analysis" element={<DataAnalysis />} />
              <Route path="/user-management" element={<AdminManagement />} />
              <Route path="/support" element={<SupportScreen />} />
              <Route
                path="/user-background-settings"
                element={<UserBackgroundSettingcen />}
              />
              <Route path="/notifications" element={<NotificationPanel />} />
              <Route path="/add-user" element={<AddSubuser />} />
              <Route path="/user-log-management" element={<UserLogSection />} />
            </Route>
            <Route path="/unauthorized" element={<UnauthorizedScreen />} />
          </>
        ) : flatUserType.includes("decentralized") ? (
          // Decentralized Routes
          <>
            <Route
              path="*"
              element={<Navigate to="/decentralized" replace />}
            />
            <Route
              element={
                <ProtectedRoute>
                  <DecentralizedLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/decentralized" element={<Dashboard />} />
              <Route path="/decentralized/dashboard" element={<Dashboard />} />
              <Route
                path="/decentralized/wallets"
                element={<WalletManagement />}
              />
              <Route
                path="/decentralized/approval"
                element={<TokenApproval />}
              />
              <Route
                path="/decentralized/bot-config"
                element={
                  <BotConfiguration
                    botType={selectedBotType}
                    onStartBot={handleStartBot}
                  />
                }
              />
              <Route
                path="/decentralized/bot-monitor"
                element={<DecentralizedBotMonitor />}
              />
              <Route path="/decentralized/trade" element={<Trade />} />
              <Route
                path="/decentralized/transactions"
                element={<DecentralizedBotMonitor />}
              />
              <Route path="/decentralized/settings" element={<Settings />} />
              <Route
                path="/decentralized/admin"
                element={<DecentralizedAdminManagement />}
              />
              <Route
                path="/decentralized/work-surface"
                element={<DecentralizedWorkSurface />}
              />
              <Route
                path="/decentralized/user-background-settings"
                element={<UserBackgroundSettings />}
              />
              <Route path="/decentralized/user-log" element={<UserLog />} />
              <Route
                path="/decentralized/notifications"
                element={<DecentralizedNotificationPanel />}
              />
              <Route
                path="/decentralized/robot-deployment"
                element={<RobotDeployment />}
              />
            </Route>
            <Route path="/unauthorized" element={<UnauthorizedScreen />} />
          </>
        ) : (
          // Fallback for unknown user types
          <Route path="*" element={<UnauthorizedScreen />} />
        )}
      </Routes>
    </Suspense>
  );
}

// Main App component
export default function App() {
  return (
    <>
      <Provider store={store}>
        <BrowserSessionGuard />
        <AuthSync />
        <AutoLogout />
        <AppInitializer>
          <AppRoutes />
        </AppInitializer>
      </Provider>
      <Toaster
        duration={5000}
        closeButton={false}
        position="top-right"
        theme="dark"
        toastOptions={{
          classNames: {
            toast: "premium-toast",
            closeButton:
              "bg-white/5 hover:bg-white/10 text-white border-white/10",
            success: "premium-toast-success",
            error: "premium-toast-error",
            info: "premium-toast-info",
            description: "text-white/40 font-medium",
            title: "text-white font-black uppercase tracking-tight",
          },
        }}
      />
    </>
  );
}
