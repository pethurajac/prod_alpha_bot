import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectAuth } from "../store/slices/authSlice";

/**
 * AuthSync component to sync authentication state from localStorage to Redux
 * This ensures new tabs get the auth state from other open tabs
 */
export default function AuthSync() {
  const dispatch = useAppDispatch();
  const { loggedIn } = useAppSelector(selectAuth);

  useEffect(() => {
    // Only sync if not already logged in Redux state
    const hasBrowserSession = sessionStorage.getItem("browserSession");
    
    // If this is a new tab (no browserSession yet) but auth exists in localStorage
    if (!hasBrowserSession) {
      const authFromLocal = localStorage.getItem("auth");
      const loggedInFromLocal = localStorage.getItem("loggedIn");
      const tokenFromLocal = localStorage.getItem("token");
      
      if (authFromLocal && loggedInFromLocal === "true") {
        try {
          const authData = JSON.parse(authFromLocal);
          
          // Store in sessionStorage for this tab
          sessionStorage.setItem("auth", authFromLocal);
          if (tokenFromLocal) sessionStorage.setItem("token", tokenFromLocal);
          sessionStorage.setItem("loggedIn", "true");
          
          // Restore auth state in Redux if needed
          if (!loggedIn) {
            // Create a custom event to trigger auth restoration
            window.dispatchEvent(new CustomEvent("restoreAuth", { 
              detail: { 
                ...authData, 
                token: tokenFromLocal 
              } 
            }));
          }
        } catch (error) {
          console.error("Failed to sync auth from localStorage:", error);
        }
      }
    }

    // Listen for storage events from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      // If loggedIn was removed in another tab, logout this tab too
      if (e.key === "loggedIn" && e.newValue === null) {
        sessionStorage.clear();
        window.location.href = "/";
      }
      
      // If auth was updated in another tab, sync it
      if (e.key === "auth" && e.newValue) {
        try {
          const authData = JSON.parse(e.newValue);
          
          // Optimization: Check if the auth data from storage is different from current sessionStorage
          const currentSessionAuth = sessionStorage.getItem("auth");
          if (currentSessionAuth && JSON.stringify(authData) === currentSessionAuth) {
            // Data is the same, no need to dispatch again
            return;
          }

          sessionStorage.setItem("auth", e.newValue);
          
          window.dispatchEvent(new CustomEvent("restoreAuth", { 
            detail: authData 
          }));
        } catch (error) {
          console.error("Failed to sync auth from storage event:", error);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [dispatch, loggedIn]);

  return null;
}