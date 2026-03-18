import { Navigate, Route, Routes } from "react-router-dom";
import { JSX, Suspense, lazy } from "react";

// Lazy load public pages
const LoginPage = lazy(() => import("../pages/LoginPage"));
const VerifyOtp = lazy(() => import("../pages/OtpVerification"));
const ForgotPassword = lazy(() => import("../pages/ForgotPasswordPage"));
const ResetPassword = lazy(() => import("../pages/ResetPassword"));
const APIImportScreen = lazy(() => import("../components/APIImportScreen"));

// Localized Suspense wrapper (not full screen UI)
const lazyLoad = (Component: JSX.Element) => (
  <Suspense fallback={<div>Loading...</div>}>
    {Component}
  </Suspense>
);

export function PublicRoutes() {
  return (
    <Routes>
      <Route path="/" element={lazyLoad(<LoginPage />)} />
      <Route path="/verifyotp" element={lazyLoad(<VerifyOtp />)} />
      <Route path="/forgetPassword" element={lazyLoad(<ForgotPassword />)} />
      <Route path="/reset-password" element={lazyLoad(<ResetPassword />)} />
      <Route path="/api-import" element={lazyLoad(<APIImportScreen />)} />

      {/* Redirect everything else */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
