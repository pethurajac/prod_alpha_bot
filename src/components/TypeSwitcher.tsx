import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  getuser,
  sendTabStatusOtp,
  verifyTabStatusVerifyOtp,
} from "../store/slices/authSlice";
import { EnableEmailOtp } from "./EnableEmailOtp";
import { Button } from "./ui/button";

interface TypeSwitcherProps {
  onSwitch: (type: "centralized" | "decentralized") => void;
}

export default function TypeSwitcher({ onSwitch }: TypeSwitcherProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { userType, userAllTypes } = useAppSelector((state) => state.auth);
  const { viewingOwnProfile } = useAppSelector((state) => state.auth);

  const [showEnableOtpScreen, setShowEnableOtpScreen] = useState(false);
  const [targetType, setTargetType] =
    useState<"centralized" | "decentralized" | null>(null);
  const [loading, setLoading] = useState(false);
  const [withoutOtp, setWithoutOtp] = useState(false);

  // User has only 1 type? Hide toggle
  const hasMultipleTypes =
    Array.isArray(userAllTypes) && userAllTypes.length > 1;
  if (!hasMultipleTypes) return null;

  const currentType = Array.isArray(userType) ? userType[0] : userType;

  // --------------------------------------------------
  // CHECK AND UPDATE withoutOtp FLAG FROM LOCALSTORAGE
  // --------------------------------------------------
  const checkWithoutOtpStatus = () => {
    try {
      const auth = localStorage.getItem("auth");
      if (auth) {
        const parsed = JSON.parse(auth);
        setWithoutOtp(parsed.withoutOtp ?? false);
      }
    } catch (error) {
      console.error("Error reading withoutOtp from localStorage:", error);
      setWithoutOtp(false);
    }
  };

  // --------------------------------------------------
  // INITIAL LOAD AND LISTEN TO LOCALSTORAGE CHANGES
  // --------------------------------------------------
  useEffect(() => {
    // Initial check
    checkWithoutOtpStatus();

    // Listen for storage changes (when updated from other tabs/windows)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "auth") {
        checkWithoutOtpStatus();
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // --------------------------------------------------
  // UPDATE withoutOtp WHEN userType CHANGES
  // --------------------------------------------------
  useEffect(() => {
    checkWithoutOtpStatus();
  }, [userType]);

  // --------------------------------------------------
  // REQUEST TO SWITCH LAYOUT (WITH OTP)
  // --------------------------------------------------
  const handleSwitchRequest = async (
    newType: "centralized" | "decentralized"
  ) => {
    if (currentType === newType) return;

    setTargetType(newType);

    try {
      const userProfile = await dispatch(getuser()).unwrap();

      // OTP NOT ENABLED → Show Enable Screen
      if (!userProfile.isEmailOtpEnabled) {
        setShowEnableOtpScreen(true);
        return;
      }
      if (userProfile.isEmailOtpEnabled) {
        // OTP ENABLED → Send OTP + Navigate to OTP Page
        await handleSendOtp(newType);
      }
    } catch (error: any) {
      toast.error(error?.message||error || error?.response?.data?.message || error?.response?.data?.errors || error?.response?.data?.error || "Failed to check OTP status", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    }
  };

  // --------------------------------------------------
  // DIRECT SWITCH WITHOUT OTP (API Call with empty OTP)
  // --------------------------------------------------
  const handleDirectSwitch = async () => {
    setLoading(true);
    
    try {
      const auth = localStorage.getItem("auth");
      if (!auth) {
        throw new Error("Auth data not found");
      }

      const parsed = JSON.parse(auth);
      const currentUserType = parsed?.userType?.[0];
      
      // Toggle between centralized and decentralized
      const newType = currentUserType === "centralized" ? "decentralized" : "centralized";

      const data = {
        otp: "", // Send 0 or empty for direct switch
        status: newType,
      };

      await dispatch(verifyTabStatusVerifyOtp(data)).unwrap();
      
      // Refresh user data to get updated type
      await dispatch(getuser()).unwrap();

      toast.success(`Switched to ${newType} layout successfully!✅`, {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      // Navigate to the new layout
      const targetPath = newType === "decentralized" ? "/decentralized" : "/";
      navigate(targetPath, { replace: true });
      
      // Call the onSwitch callback
      onSwitch(newType);

      // Update withoutOtp status after successful switch
      checkWithoutOtpStatus();
    } catch (error: any) {
      toast.error(error?.message||error || error?.response?.data?.message || error?.response?.data?.errors || error?.response?.data?.error || "Failed to switch user type", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // SEND OTP AND REDIRECT TO /layout-otp
  // --------------------------------------------------
  const handleSendOtp = async (newType: "centralized" | "decentralized") => {
    setLoading(true);
    try {
      await dispatch(sendTabStatusOtp()).unwrap();

      toast.success("OTP sent to your email!✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      // Redirect to layout OTP page
      navigate(`/layout-otp?type=${newType}`);
    } catch (error: any) {
      toast.error(error||error?.response?.data?.message || error?.response?.data?.errors || error?.response?.data?.error || "Failed to send OTP", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // OTP ENABLED SCREEN CALLBACK
  // --------------------------------------------------
  const handleOtpEnabled = () => {
    setShowEnableOtpScreen(false);

    // After enabling OTP → send OTP immediately
    if (targetType) {
      handleSendOtp(targetType);
    }
  };

  useEffect(() => {
    if (viewingOwnProfile) {
      setShowEnableOtpScreen(false);
    }
  }, [viewingOwnProfile]);
  return (
    <>
      {/* ---------- SHOW OTP ENABLE SCREEN ---------- */}
      {showEnableOtpScreen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-800 rounded-lg max-w-md w-full">
            <EnableEmailOtp
              isEnabled={false}
              mode="enable"
              onEnabled={handleOtpEnabled}
              onCancel={() => setShowEnableOtpScreen(false)}
            />
          </div>
        </div>
      )}

      {/* ---------- SWITCH LAYOUT BUTTONS ---------- */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 rounded-lg border border-gray-700">
        {/* Centralized Button */}
        <Button
          variant={currentType === "centralized" ? "default" : "ghost"}
          size="sm"
          onClick={
            withoutOtp
              ? handleDirectSwitch
              : () => handleSwitchRequest("centralized")
          }
          disabled={loading}
          className={`text-xs ${
            currentType === "centralized"
              ? "bg-blue-600 hover:bg-blue-700"
              : "hover:bg-gray-700"
          }`}
        >
          Centralized
        </Button>

        {/* Decentralized Button */}
        <Button
          variant={currentType === "decentralized" ? "default" : "ghost"}
          size="sm"
          onClick={
            withoutOtp
              ? handleDirectSwitch
              : () => handleSwitchRequest("decentralized")
          }
          disabled={loading}
          className={`text-xs ${
            currentType === "decentralized"
              ? "bg-blue-600 hover:bg-blue-700"
              : "hover:bg-gray-700"
          }`}
        >
          Decentralized
        </Button>
      </div>
    </>
  );
}
// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { toast } from "sonner";
// import { useAppDispatch, useAppSelector } from "../store/hooks";
// import {
//   getuser,
//   sendTabStatusOtp,
//   verifyTabStatusVerifyOtp
// } from "../store/slices/authSlice";
// import { EnableEmailOtp } from "./EnableEmailOtp";
// import { Button } from "./ui/button";

// interface TypeSwitcherProps {
//   onSwitch: (type: "centralized" | "decentralized") => void;
// }

// export default function TypeSwitcher({ onSwitch }: TypeSwitcherProps) {
//   const dispatch = useAppDispatch();
//   const navigate = useNavigate();

//   const { userType, userAllTypes } = useAppSelector((state) => state.auth);
//   const {viewingOwnProfile} = useAppSelector((state) => state.user);

//   const [showEnableOtpScreen, setShowEnableOtpScreen] = useState(false);
//   const [targetType, setTargetType] =
//     useState<"centralized" | "decentralized" | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [withoutOtp, setWithoutOtp] = useState(false);
//   // User has only 1 type? Hide toggle
//   const hasMultipleTypes =
//     Array.isArray(userAllTypes) && userAllTypes.length > 1;
//   if (!hasMultipleTypes) return null;

//   const currentType = Array.isArray(userType) ? userType[0] : userType;

//   // --------------------------------------------------
//   // REQUEST TO SWITCH LAYOUT
//   // --------------------------------------------------
//   const handleSwitchRequest = async (
//     newType: "centralized" | "decentralized"
//   ) => {
//     if (currentType === newType) return;

//     setTargetType(newType);

//     try {
//       const userProfile = await dispatch(getuser()).unwrap();

//       // OTP NOT ENABLED → Show Enable Screen
//       if (!userProfile.isEmailOtpEnabled) {
//         setShowEnableOtpScreen(true);
//         return;
//       }
//       if (userProfile.isEmailOtpEnabled) {
//         // OTP ENABLED → Send OTP + Navigate to OTP Page
//         await handleSendOtp(newType);
//       }
//     } catch (error: any) {
//       toast.error(error?.message || "Failed to check OTP status", {
//         style: { backgroundColor: "#dc2626", color: "white" },
//       });
//     }
//   };
// // --------------------------------------------------
//   // DIRECT SWITCH WITHOUT OTP (No API Call)
//   // --------------------------------------------------
//   const handleDirectSwitch = () => {
//     const auth = localStorage.getItem("auth");
//     let userType = null
//     if (auth) {
//       const parsed = JSON.parse(auth);
//       userType = parsed?.userType?.[0] === "centralized" ? "decentralized" : "centralized";
//     }
//     const data = {
//       otp: "",
//       status: userType
//     }
//     try{
//       const response = dispatch(verifyTabStatusVerifyOtp(data)).unwrap();
//       toast.success("User type switched successfully!");
//     }catch(error){
//       toast.error("Failed to switch user type")
//     }
//   }
//   // --------------------------------------------------
//   // SEND OTP AND REDIRECT TO /layout-otp
//   // --------------------------------------------------
//   const handleSendOtp = async (
//     newType: "centralized" | "decentralized"
//   ) => {
//     setLoading(true);
//     try {
//       await dispatch(sendTabStatusOtp()).unwrap();

//       toast.success("OTP sent to your email!", {
//         style: { backgroundColor: "#16a34a", color: "white" },
//       });

//       // ⬅ REDIRECT TO LAYOUT OTP PAGE
//       navigate(`/layout-otp?type=${newType}`);
//     } catch (error: any) {
//       toast.error(error || "Failed to send OTP");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // --------------------------------------------------
//   // OTP ENABLED SCREEN CALLBACK
//   // --------------------------------------------------
//   const handleOtpEnabled = () => {
//     setShowEnableOtpScreen(false);

//     // After enabling OTP → send OTP immediately
//     if (targetType) {
//       handleSendOtp(targetType);
//     }
//   };

//   useEffect(() => {
//     if (viewingOwnProfile) {
//       setShowEnableOtpScreen(false);
//     }
//   }, [viewingOwnProfile]);
//   useEffect(() => {
//     const auth = localStorage.getItem("auth");
//     if (auth) {
//       const parsed = JSON.parse(auth);
//       setWithoutOtp(parsed.withoutOtp);
//     }
//   }, []);
//   return (
//     <>
//       {/* ---------- SHOW OTP ENABLE SCREEN ---------- */}
//       {showEnableOtpScreen && (
//         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
//           <div className="bg-gray-800 rounded-lg max-w-md w-full">
//             <EnableEmailOtp
//               isEnabled={false}
//               mode="enable"
//               onEnabled={handleOtpEnabled}
//               onCancel={() => setShowEnableOtpScreen(false)}
//             />
//           </div>
//         </div>
//       )}

//       {/* ---------- SWITCH LAYOUT BUTTONS ---------- */}
//       <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 rounded-lg border border-gray-700">
//         {/* Centralized */}
//         {withoutOtp?  <Button
//           variant={currentType === "centralized" ? "default" : "ghost"}
//           size="sm"
//           onClick={handleDirectSwitch}
         
//           disabled={loading}
//           className={`text-xs ${
//             currentType === "centralized"
//               ? "bg-blue-600 hover:bg-blue-700"
//               : "hover:bg-gray-700"
//           }`}
//         >
//           Centralized
//         </Button>: <Button
//           variant={currentType === "centralized" ? "default" : "ghost"}
//           size="sm"
//            onClick={() => handleSwitchRequest("centralized")}
//           disabled={loading}
//           className={`text-xs ${
//             currentType === "centralized"
//               ? "bg-blue-600 hover:bg-blue-700"
//               : "hover:bg-gray-700"
//           }`}
//         >
//           Centralized
//         </Button>}
//         {/* Decentralized */}
//           {withoutOtp?  <Button
//           variant={currentType === "decentralized" ? "default" : "ghost"}
//           size="sm"
//           onClick={handleDirectSwitch}
//           disabled={loading}
//           className={`text-xs ${
//             currentType === "decentralized"
//               ? "bg-blue-600 hover:bg-blue-700"
//               : "hover:bg-gray-700"
//           }`}
//         >
//           Decentralized
//         </Button>:  <Button
//           variant={currentType === "decentralized" ? "default" : "ghost"}
//           size="sm"
//           onClick={() => handleSwitchRequest("decentralized")}

//           disabled={loading}
//           className={`text-xs ${
//             currentType === "decentralized"
//               ? "bg-blue-600 hover:bg-blue-700"
//               : "hover:bg-gray-700"
//           }`}
//         >
//           Decentralized
//         </Button>}
//         {/* <Button
//           variant={currentType === "centralized" ? "default" : "ghost"}
//           size="sm"
//           onClick={() => handleSwitchRequest("centralized")}
//           disabled={loading}
//           className={`text-xs ${
//             currentType === "centralized"
//               ? "bg-blue-600 hover:bg-blue-700"
//               : "hover:bg-gray-700"
//           }`}
//         >
//           Centralized
//         </Button>

//         <Button
//           variant={currentType === "decentralized" ? "default" : "ghost"}
//           size="sm"
//           onClick={() => handleSwitchRequest("decentralized")}
//           disabled={loading}
//           className={`text-xs ${
//             currentType === "decentralized"
//               ? "bg-blue-600 hover:bg-blue-700"
//               : "hover:bg-gray-700"
//           }`}
//         >
//           Decentralized
//         </Button> */}
//       </div>
//     </>
//   );
// }
