import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectAuth } from "../store/slices/authSlice";
import { logOut } from "../store/slices/authThunks";

const API = import.meta.env.VITE_BACKEND_URL;

export default function BrowserSessionGuard() {
  const dispatch = useAppDispatch();
  const { loggedIn } = useAppSelector(selectAuth);

  useEffect(() => {
    // Generate unique tab ID
    let tabId = sessionStorage.getItem("tabId");
    if (!tabId) {
      tabId = `tab_${Date.now()}_${Math.random()}`;
      sessionStorage.setItem("tabId", tabId);
    }

    // Check if this is a completely new browser session
    const checkBrowserSession = () => {
      const openTabs = JSON.parse(localStorage.getItem("openTabs") || "[]");
      const hasBrowserSession = sessionStorage.getItem("browserSession");
      const hasAuthInLocalStorage = localStorage.getItem("auth") || localStorage.getItem("loggedIn");

      // Only clear auth if:
      // 1. No browser session marker (new tab)
      // 2. No open tabs (all tabs were closed)
      // 3. No auth in localStorage (browser was completely closed)
      if (!hasBrowserSession && openTabs.length === 0 && !hasAuthInLocalStorage) {
        // Clear all auth data for fresh start
        localStorage.removeItem("auth");
        localStorage.removeItem("token");
        localStorage.removeItem("loggedIn");
        sessionStorage.clear();
        dispatch(logOut());

        // Set the tab ID again after clearing
        tabId = `tab_${Date.now()}_${Math.random()}`;
        sessionStorage.setItem("tabId", tabId);
      }

      // Mark this browser session as active
      sessionStorage.setItem("browserSession", "active");
    };

    // Run browser session check
    checkBrowserSession();

    // Register this tab in localStorage with timestamp
    const registerTab = () => {
      const tabs = JSON.parse(localStorage.getItem("openTabs") || "[]");
      const tabInfo = {
        id: tabId,
        timestamp: Date.now(),
      };

      // Remove old entry for this tab if exists
      const filteredTabs = tabs.filter((tab: any) => tab.id !== tabId);
      filteredTabs.push(tabInfo);

      localStorage.setItem("openTabs", JSON.stringify(filteredTabs));
    };

    // Unregister this tab from localStorage
    const unregisterTab = () => {
      const tabs = JSON.parse(localStorage.getItem("openTabs") || "[]");
      const updatedTabs = tabs.filter((tab: any) => tab.id !== tabId);
      localStorage.setItem("openTabs", JSON.stringify(updatedTabs));

      // If no more tabs are open, clear auth data
      if (updatedTabs.length === 0) {
        if (API) {
          // Send logout beacon to server
          navigator.sendBeacon(`${API}/user/logout`);
        }
        // Clear all auth-related data
        localStorage.removeItem("auth");
        localStorage.removeItem("token");
        localStorage.removeItem("loggedIn");
        localStorage.removeItem("openTabs");
      }
    };

    // Initial registration
    registerTab();

    // Keep tab registered with heartbeat (every 3 seconds)
    const heartbeatInterval = setInterval(() => {
      registerTab();
    }, 3000);

    // Handle page visibility change
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        registerTab();
      }
    };

    // Handle page unload (tab close)
    const handleUnload = () => {
      unregisterTab();
    };

    // Add event listeners
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleUnload);
    window.addEventListener("pagehide", handleUnload);

    // Cleanup on component unmount
    return () => {
      clearInterval(heartbeatInterval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleUnload);
      window.removeEventListener("pagehide", handleUnload);
      unregisterTab();
    };
  }, [dispatch]);

  // Clean up stale tabs periodically
  useEffect(() => {
    const cleanupStaleTabs = () => {
      const tabs = JSON.parse(localStorage.getItem("openTabs") || "[]");
      const now = Date.now();
      const STALE_THRESHOLD = 10000; // 10 seconds

      // Remove tabs that haven't updated recently
      const activeTabs = tabs.filter((tab: any) => {
        return now - tab.timestamp < STALE_THRESHOLD;
      });

      if (activeTabs.length !== tabs.length) {
        localStorage.setItem("openTabs", JSON.stringify(activeTabs));

        // If all tabs are gone, clear auth
        if (activeTabs.length === 0) {
          localStorage.removeItem("auth");
          localStorage.removeItem("token");
          localStorage.removeItem("loggedIn");
        }
      }
    };

    // Run cleanup immediately
    cleanupStaleTabs();

    // Run cleanup every 5 seconds
    const cleanupInterval = setInterval(cleanupStaleTabs, 5000);

    return () => {
      clearInterval(cleanupInterval);
    };
  }, []);

  return null;
}