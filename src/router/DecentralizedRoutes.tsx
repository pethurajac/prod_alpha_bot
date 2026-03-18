import { JSX, lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "../router/ProtectedRoute";
import Spinner from "../components/ui/spinner";

// Lazy-loaded pages (⭐ This is the real performance improvement)
const DecentralizedLayout = lazy(() => import("../Decentralized/components/ui/layout"));
const Dashboard = lazy(() => import("../Decentralized/components/Dashboard"));
const WalletManagement = lazy(() => import("../Decentralized/components/WalletManagement"));
const TokenApproval = lazy(() => import("../Decentralized/components/TokenApproval"));
const BotConfiguration = lazy(() => import("../Decentralized/components/BotConfiguration"));
const DecentralizedBotMonitor = lazy(() => import("../Decentralized/components/BotMonitor"));
const Trade = lazy(() => import("../Decentralized/components/Trade"));
const DecentralizedWorkSurface = lazy(() => import("../Decentralized/components/WorkSurface"));
const UserBackgroundSettings = lazy(() => import("../Decentralized/components/UserBackgroundSetting"));
const UserLog = lazy(() => import("../Decentralized/components/UserLog"));
const RobotDeployment = lazy(() => import("../Decentralized/components/RobotDeployment"));
const Settings = lazy(() => import("../Decentralized/components/Settings"));
const DecentralizedAdminManagement = lazy(() => import("../Decentralized/components/AdminManagement"));
const DecentralizedNotificationPanel = lazy(() => import("../Decentralized/components/NotificationPanel"));
const UnauthorizedScreen = lazy(() => import("../pages/UnauthorizedScreen"));

const suspense = (child: JSX.Element) => (
  <Suspense fallback={<Spinner />}>{child}</Suspense>
);

export function DecentralizedRoutes() {
  return (
    <Routes>
      <Route
        element={
          <ProtectedRoute>
            {suspense(<DecentralizedLayout />)}
          </ProtectedRoute>
        }
      >
        <Route path="/decentralized" element={suspense(<Dashboard />)} />
        <Route path="/decentralized/wallets" element={suspense(<WalletManagement />)} />
        <Route path="/decentralized/approval" element={suspense(<TokenApproval />)} />
        <Route
          path="/decentralized/bot-config"
          element={suspense(<BotConfiguration botType="" onStartBot={() => {}} />)}
        />
        <Route path="/decentralized/bot-monitor" element={suspense(<DecentralizedBotMonitor />)} />
        <Route path="/decentralized/trade" element={suspense(<Trade />)} />
        <Route path="/decentralized/settings" element={suspense(<Settings />)} />
        <Route path="/decentralized/admin" element={suspense(<DecentralizedAdminManagement />)} />
        <Route path="/decentralized/work-surface" element={suspense(<DecentralizedWorkSurface />)} />
        <Route path="/decentralized/user-background-settings" element={suspense(<UserBackgroundSettings />)} />
        <Route path="/decentralized/user-log" element={suspense(<UserLog />)} />
        <Route path="/decentralized/notifications" element={suspense(<DecentralizedNotificationPanel />)} />
        <Route path="/decentralized/robot-deployment" element={suspense(<RobotDeployment />)} />
      </Route>

      <Route path="/unauthorized" element={suspense(<UnauthorizedScreen />)} />
      <Route path="*" element={<Navigate to="/decentralized" replace />} />
    </Routes>
  );
}
