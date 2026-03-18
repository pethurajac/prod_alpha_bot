import { useEffect } from "react";

import { toast } from "sonner";
import { useAppDispatch } from "../store/hooks";
import { logOut } from "../store/slices/authSlice";

const AutoLogout = () => {
  const dispatch = useAppDispatch();
  //   const logoutTime = 15 * 1000; // 15 seconds
  //   const warningTime = 10 * 1000;
  const logoutTime = 30 * 60 * 1000; // 30 minutes
  const warningTime = 25 * 60 * 1000; // 25 minutes

  useEffect(() => {
    let logoutTimer: ReturnType<typeof setTimeout>;
    let warningTimer: ReturnType<typeof setTimeout>;

    const events = [
      "mousedown",
      "mousemove",
      "keypress",
      "scroll",
      "touchstart",
    ];

    const showWarning = () => {
      toast.dismiss();
      toast.warning("You will be logged out in 5 minutes due to inactivity 🛑", {
        duration: 5000,
        className: 'bg-amber-400 text-amber-900 border-none',
      });
    };

    const handleLogout = async () => {
      toast.dismiss();
      toast.error("You have been logged out due to inactivity 🛑");
      await dispatch(logOut());
      window.location.href = "/login";
    };

    const resetTimers = () => {
      clearTimeout(logoutTimer);
      clearTimeout(warningTimer);

      warningTimer = setTimeout(showWarning, logoutTime - warningTime);
      logoutTimer = setTimeout(handleLogout, logoutTime);
    };

    resetTimers();

    events.forEach((event) => {
      window.addEventListener(event, resetTimers);
    });

    return () => {
      clearTimeout(logoutTimer);
      clearTimeout(warningTimer);

      events.forEach((event) => {
        window.removeEventListener(event, resetTimers);
      });

      toast.dismiss();
    };
  }, [dispatch]);

  return null;
};

export default AutoLogout;
