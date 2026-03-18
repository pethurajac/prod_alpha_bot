import { JSX, Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "../router/ProtectedRoute";
import Layout from "../components/ui/Layout";
import Spinner from "../components/ui/spinner";
import { SupportScreen } from "../components/SupportScreen";
import UnauthorizedScreen from "../pages/UnauthorizedScreen";
import UserBackgroundSettingcen from "../components/UserBackgroundSetting";
import AddSubuser from "../components/AddSubuser";
import { UserLogSection } from "../components/UserLog";
import { NotificationPanel } from "../components/NotificationPanel";

const ControlPanel = lazy(() => import("../components/ControlPanel"));
const BotList = lazy(() => import("../components/BotList"));
const BotMonitor = lazy(() => import("../components/BotMonitor"));
const WorkSurface = lazy(() => import("../components/WorkSurface"));
const RiskControl = lazy(() => import("../components/RiskControl"));
const DataAnalysis = lazy(() => import("../components/DataAnalysis"));
const TransactionLog = lazy(() => import("../components/TransactionLog"));
const AdminManagement = lazy(() => import("../components/AdminManagement"));

export function CentralizedRoutes() {
  const suspense = (child: JSX.Element) => (
    <Suspense fallback={<Spinner />}>{child}</Suspense>
  );

  return (
    <Routes>
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={suspense(<ControlPanel />)} />
        <Route path="/bot-list" element={suspense(<BotList />)} />
        <Route path="/bot-monitor" element={suspense(<BotMonitor />)} />
        <Route path="/work-surface" element={suspense(<WorkSurface />)} />
        <Route path="/transactions" element={suspense(<TransactionLog />)} />
        <Route path="/risk-control" element={suspense(<RiskControl />)} />
        <Route path="/data-analysis" element={suspense(<DataAnalysis />)} />
        <Route path="/user-management" element={suspense(<AdminManagement />)} />

        <Route path="/support" element={<SupportScreen />} />
        <Route path="/add-user" element={<AddSubuser />} />
        <Route path="/notifications" element={<NotificationPanel />} />
        <Route path="/user-background-settings" element={<UserBackgroundSettingcen />} />
        <Route path="/user-log-management" element={<UserLogSection />} />
      </Route>

      <Route path="/unauthorized" element={<UnauthorizedScreen />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
