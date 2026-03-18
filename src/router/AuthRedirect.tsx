import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectAuth } from "../store/slices/authSlice";

export const AuthRedirect = () => {
  const { loggedIn, userType } = useSelector(selectAuth);

  if (!loggedIn) return <Navigate to="/login" />;

  switch (userType) {
    case "centralized":
      return <Navigate to="/dashboard" />;
    case "decentralized":
      return <Navigate to="/decentralized" />;
    case "user":
      return <Navigate to="/user" />;
    default:
      return <Navigate to="/login" />;
  }
};
