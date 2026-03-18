import React from "react";
import { Navigate } from "react-router-dom";
import Spinner from "../components/ui/spinner";
import { useAppSelector } from "../store/hooks";
import { selectAuth } from "../store/slices/authSlice";

const LoadingScreen = () => (
  <div className="flex justify-center items-center h-screen text-lg">
    <Spinner/>
  </div>
);

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { loggedIn, loading } = useAppSelector(selectAuth);
  if (loading && !loggedIn) return <LoadingScreen />;
  if (!loggedIn) return <Navigate to="/" replace />;
  return <>{children}</>;
};

