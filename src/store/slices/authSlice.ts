// src/store/slices/authSlice.ts

import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "..";

import {
  AuthState,
  User,
  UserType,
} from "../../types";

/* ----------------------------------------- 
   STORAGE HELPERS (for auth data)
------------------------------------------ */
const loadSession = (): Partial<AuthState> => {
  try {
    let raw = localStorage.getItem("auth");
    if (raw) {
      const parsed = JSON.parse(raw);
      sessionStorage.setItem("auth", raw);

      if (localStorage.getItem("token")) {
        sessionStorage.setItem("token", localStorage.getItem("token")!);
      }
      if (localStorage.getItem("loggedIn")) {
        sessionStorage.setItem("loggedIn", localStorage.getItem("loggedIn")!);
      }
      return parsed;
    }

    raw = sessionStorage.getItem("auth");
    return raw ? JSON.parse(raw) : {};
  } catch {
    sessionStorage.clear();
    localStorage.removeItem("auth");
    localStorage.removeItem("token");
    localStorage.removeItem("loggedIn");
    return {};
  }
};

const saveSession = (state: AuthState) => {
  try {
    const authData = JSON.stringify({
      loggedIn: state.loggedIn,
      token: state.token,
      userType: state.userType,
      userAllTypes: state.userAllTypes,
      role: state.role,

      isEmailOtpEnabled: state.isEmailOtpEnabled,
      is2FAEnabled: state.is2FAEnabled,
    });

    localStorage.setItem("auth", authData);
    localStorage.setItem("loggedIn", state.loggedIn ? "true" : "false");
    if (state.token) localStorage.setItem("token", state.token);

    sessionStorage.setItem("auth", authData);
    sessionStorage.setItem("loggedIn", state.loggedIn ? "true" : "false");
    if (state.token) sessionStorage.setItem("token", state.token);
  } catch (error) {
    console.error("Failed to save session:", error);
  }
};

const clearSession = () => {
  sessionStorage.removeItem("auth");
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("loggedIn");

  localStorage.removeItem("auth");
  localStorage.removeItem("token");
  localStorage.removeItem("loggedIn");
};

// Load persisted auth
const persistedAuth = typeof window !== "undefined" ? loadSession() : {};

import {
  getProfile,
  getSubuser,
  updateProfile,
  updateImage,
  loginHistory,
  initializeUser,
  getManageIP,
  changePassword,
  login,
  verifyLogin2FA,
  verifyOtp,
  resendOtp,
  checkUser,
  logOut,
  getuser,
  verifyTabStatusVerifyOtp,
  sendTabStatusOtp,
  sendEnableOtpApi,
  disableOtpApi,
  verifyEmailOtpApi,
  enable2FA,
  verifyEnable2FA,
  disable2FA,
  getOtp
} from "./authThunks";

export {
  getProfile,
  getSubuser,
  updateProfile,
  updateImage,
  loginHistory,
  initializeUser,
  getManageIP,
  changePassword,
  login,
  verifyLogin2FA,
  verifyOtp,
  resendOtp,
  checkUser,
  logOut,
  getuser,
  verifyTabStatusVerifyOtp,
  sendTabStatusOtp,
  sendEnableOtpApi,
  disableOtpApi,
  verifyEmailOtpApi,
  enable2FA,
  verifyEnable2FA,
  disable2FA,
  getOtp
};

const initialState: AuthState = {
  // ---------- AUTH ----------
  userType: Array.isArray(persistedAuth.userType)
    ? persistedAuth.userType
    : persistedAuth.userType
      ? [persistedAuth.userType as any]
      : [],
  token: persistedAuth.token ?? null,
  userAllTypes: persistedAuth.userAllTypes ?? [],
  role: persistedAuth.role ?? null,
  loading: false,
  error: null,
  blockError: null,
  loggedIn: !!persistedAuth.loggedIn,
  successMessage: null,
  isEmailOtpEnabled: persistedAuth.isEmailOtpEnabled ?? false,
  is2FAEnabled: persistedAuth.is2FAEnabled ?? false,

  // manageIP
  manageIPs: (persistedAuth.manageIPs as any[]) ?? [],
  manageIPsLoading: false,
  manageIPsError: null,
  userTypes: [],
  // ---------- USER ----------
  user: null,
  loginHistory: [],
  subuser: null,
  viewingOwnProfile: false, // Set to false by default to prevent auto-fetch on mount until requested
  view2FA: false,
  viewEmailVerification: false,
};

/* ----------------------------------------- 
   SLICE
------------------------------------------ */

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // ✅ AUTH reducers
    loginSuccess: (
      state,
      action: PayloadAction<{
        token: string;
        userType: UserType;
        role: string;
      }>,
    ) => {
      state.loggedIn = true;
      state.userType = action.payload.userType;
      state.token = action.payload.token;
      state.role = action.payload.role;
      state.loading = false;
      state.error = null;
      saveSession(state);
    },

    logout: (state) => {
      state.loggedIn = false;
      state.userType = [];
      state.userAllTypes = [];
      state.token = null;
      state.loading = false;
      state.error = null;
      state.isEmailOtpEnabled = false;
      state.is2FAEnabled = false;

      // ✅ clear user data too
      state.user = null;
      state.loginHistory = [];
      state.subuser = null;

      clearSession();
    },

    loadAuthFromStorage: (state) => {
      try {
        let raw = localStorage.getItem("auth");
        if (!raw) raw = sessionStorage.getItem("auth");
        if (!raw) return;

        const parsed = JSON.parse(raw);
        state.loggedIn = !!parsed.loggedIn;
        state.token = parsed.token ?? null;
        state.userType = (parsed.userType as UserType) ?? [];
        state.userAllTypes = parsed.userAllTypes ?? [];
        state.isEmailOtpEnabled = parsed.isEmailOtpEnabled ?? false;
        state.is2FAEnabled = parsed.is2FAEnabled ?? false;
        state.loading = false;
        state.error = null;
      } catch {
        console.warn("Failed to parse auth from storage, clearing.");
        clearSession();
      }
    },

    setLoggedIn: (state, action: PayloadAction<boolean>) => {
      state.loggedIn = action.payload;
      if (typeof window !== "undefined") {
        if (action.payload) {
          localStorage.setItem("loggedIn", "true");
          sessionStorage.setItem("loggedIn", "true");
        } else {
          clearSession();
        }
      }
    },

    setUserType: (state, action: PayloadAction<UserType>) => {
      state.userType = action.payload;
      if (state.loggedIn) saveSession(state);
    },

    switchUserTypeLocally: (state, action: PayloadAction<UserType>) => {
      const newType: any = action.payload;
      state.userType = [newType];
      state.successMessage = `Switched to ${newType} mode`;
      if (state.loggedIn) saveSession(state);
    },

    setUserAllType: (state, action: PayloadAction<UserType[]>) => {
      state.userAllTypes = action.payload;
      if (state.loggedIn) saveSession(state);
    },

    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },

    clearError: (state) => {
      state.error = null;
    },

    clearAuthState: (state) => {
      state.userType = [];
      state.token = null;
      state.userAllTypes = [];
      state.role = null;
      state.loading = false;
      state.error = null;
      state.loggedIn = false;
      state.successMessage = null;
      state.isEmailOtpEnabled = false;
      state.is2FAEnabled = false;

      // ✅ clear user data
      state.user = null;
      state.loginHistory = [];
      state.subuser = null;

      if (typeof window !== "undefined") clearSession();
    },

    // ✅ USER reducers (merged)
    setUserProfile: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.error = null;
    },

    updateUserProfile: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },

    clearUserData: (state) => {
      state.user = null;
      state.loginHistory = [];
      state.subuser = null;
    },

    setViewingOwnProfile: (state, action: PayloadAction<boolean>) => {
      state.viewingOwnProfile = action.payload;
    },

    setView2FA: (state, action: PayloadAction<boolean>) => {
      state.view2FA = action.payload;
    },

    setViewEmailVerification: (state, action: PayloadAction<boolean>) => {
      state.viewEmailVerification = action.payload;
    },
  },

  extraReducers: (builder) => {
    /* ---------------- AUTH ---------------- */

    builder
      .addCase(changePassword.pending, (state) => {
        state.error = null;
        state.successMessage = null;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.successMessage = "Password changed successfully!";
        state.error = null;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.error = action.payload as string;
        state.successMessage = null;
      });

    builder
      .addCase(logOut.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logOut.fulfilled, (state) => {
        state.loading = false;
        state.userType = [];
        state.userAllTypes = [];
        state.token = null;
        state.loggedIn = false;
        state.role = null;

        // ✅ clear user
        state.user = null;
        state.loginHistory = [];
        state.subuser = null;
      })
      .addCase(logOut.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload as any;
        if (payload?.success) {
            state.blockError = null;
        } else {
            // Allow handling errors like ACCOUNT_BLOCKED even in fulfilled state
            state.blockError = payload;
        }
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.blockError = action.payload as any;
      });

    builder
      .addCase(verifyOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload as any;
        if (payload?.code === "2FA_REQUIRED") {
            state.loggedIn = false; // Not fully logged in yet
        } else {
            state.loggedIn = true;
        }
        state.error = null;
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.loading = false;
        // Don't set generic error if we have a specific code that will be handled by UI
        const payload = action.payload as any;
        if (payload?.code === "2FA_REQUIRED") {
            state.error = null; 
        } else {
             state.error = payload?.message || "Verify failed. Please try again.";
        }
      })
      .addCase(verifyLogin2FA.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyLogin2FA.fulfilled, (state, action) => {
        state.loading = false;
        state.loggedIn = true;
        state.error = null;
        
        // Update state with response data
        const payload = action.payload as any;
        if (payload.token) state.token = payload.token;
        if (payload.user?.type) {
             state.userType = Array.isArray(payload.user.type) ? payload.user.type : [payload.user.type];
        }

        saveSession(state); // ✅ Persist session
      })
      .addCase(verifyLogin2FA.rejected, (state, action) => {
        state.loading = false;
        const payload = action.payload as any;
        state.error = payload?.message || "2FA Verification failed.";
      });

    builder
      .addCase(getuser.fulfilled, (state, action) => {
        if (action.payload) {
          if (action.payload?.default) {
            state.userType = [action.payload.default];
          }
          // state.userTypes = action.payload;

          state.userTypes = action.payload.type || [];
          state.isEmailOtpEnabled = action.payload.isEmailOtpEnabled || false;
          state.is2FAEnabled = action.payload.is2FAEnabled || false;

          if (state.loggedIn) saveSession(state);
        }
      })
      .addCase(getuser.rejected, (state, action) => {
        state.error = action.payload as string;
        state.loggedIn = false;
      });

    builder
      .addCase(verifyEmailOtpApi.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyEmailOtpApi.fulfilled, (state, action) => {
        state.loading = false;

        if ((action.meta.arg.type as string) === "enable") {
          state.isEmailOtpEnabled = true;
        } else {
          state.isEmailOtpEnabled = false;
        }

        state.successMessage = "Email OTP updated successfully!";
        state.error = null;

        if (state.loggedIn) saveSession(state);
      })
      .addCase(verifyEmailOtpApi.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(enable2FA.fulfilled, (state, action) => {
        state.successMessage = action.payload?.message || "2FA setup started!";
        state.error = null;
      })
      .addCase(enable2FA.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    builder
      .addCase(verifyEnable2FA.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyEnable2FA.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage =
          action.payload?.message || "2FA enabled successfully!";
        state.is2FAEnabled = true;
        state.error = null;

        if (state.loggedIn) saveSession(state);
      })
      .addCase(verifyEnable2FA.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(disable2FA.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(disable2FA.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage =
          action.payload?.message || "2FA disabled successfully!";
        state.is2FAEnabled = false;
        state.error = null;

        if (state.loggedIn) saveSession(state);
      })
      .addCase(disable2FA.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // manage IPs
    builder
      .addCase(getManageIP.pending, (state) => {
        state.manageIPsLoading = true;
        state.manageIPsError = null;
      })
      .addCase(getManageIP.fulfilled, (state, action) => {
        state.manageIPsLoading = false;
        const payload = action.payload as any;
        if (payload?.success && payload?.result) {
          state.manageIPs = payload.result;
        } else if (Array.isArray(payload)) {
          state.manageIPs = payload;
        } else if (payload?.data) {
          state.manageIPs = payload.data;
        } else {
          state.manageIPs = payload;
        }
      })
      .addCase(getManageIP.rejected, (state, action) => {
        state.manageIPsLoading = false;
        state.manageIPsError = action.payload as any;
      });

    /* ---------------- USER ---------------- */

    builder
      .addCase(initializeUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(initializeUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.error = null;

        state.is2FAEnabled = !!action.payload.is2FAEnabled;
        state.isEmailOtpEnabled = !!action.payload.isEmailOtpEnabled;
      })

      .addCase(initializeUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    
    builder
      .addCase(getProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(getProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.error = null;

        // ✅ IMPORTANT: sync global flags from user profile
        state.is2FAEnabled = !!action.payload.is2FAEnabled;
        state.isEmailOtpEnabled = !!action.payload.isEmailOtpEnabled;
      })

      .addCase(getProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.user = null;
      });

    builder
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(updateImage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateImage.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.user = action.payload; // ✅ ensure image changes reflect
        }
        state.error = null;
      })
      .addCase(updateImage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Unknown error occurred";
      });

    builder
      .addCase(loginHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.loginHistory = action.payload;
        state.error = null;
      })
      .addCase(loginHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(checkUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(checkUser.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
            state.loggedIn = true;
            state.user = action.payload.user || null;
            if (action.payload.user?.type) {
                 state.userType = (Array.isArray(action.payload.user.type) 
                    ? action.payload.user.type 
                    : [action.payload.user.type]) as any;
            }
            saveSession(state); // ✅ Persist session
        } else {
             state.loggedIn = false;
             if (typeof window !== 'undefined') clearSession(); // Clear if check fails
        }
        state.error = null;
      })
      .addCase(checkUser.rejected, (state) => {
        state.loading = false;
        state.loggedIn = false;
        state.user = null;
        // Don't set global error for checkUser as it might be background check
      });

    builder
      .addCase(getSubuser.pending, (state) => {
        state.loading = true;
      })
      .addCase(getSubuser.fulfilled, (state, action) => {
        state.loading = false;
        state.subuser = action.payload;
        state.error = null;
      })
      .addCase(getSubuser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

/* ----------------------------------------- 
   EXPORTS
------------------------------------------ */

export const {
  loginSuccess,
  logout,
  loadAuthFromStorage,
  setLoggedIn,
  setUserType,
  setUserAllType,
  clearSuccessMessage,
  clearError,
  switchUserTypeLocally,
  clearAuthState,

  // user reducers
  setUserProfile,
  updateUserProfile,
  clearUserData,
  setViewingOwnProfile,
  setView2FA,
  setViewEmailVerification,
} = authSlice.actions;

export default authSlice.reducer;

export const selectAuth = (state: RootState) => state.auth;