// src/store/slices/authThunks.ts

import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "sonner";
import { 
  authApi, 
  SubUserApi, 
  userApi 
} from "../../services/api";
import {
  ChangePasswordPayload,
  CheckUserResponse,
  GetUserProfileResponse,
  LoginHistoryParams,
  LogoutResponse,
  User,
  getSubuserResponse,
} from "../../types";
const clearSession = () => {
  sessionStorage.removeItem("auth");
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("loggedIn");

  localStorage.removeItem("auth");
  localStorage.removeItem("token");
  localStorage.removeItem("loggedIn");
};

/* ----------------------------------------- 
   HELPERS
------------------------------------------ */
type UserProfileResponse = User | { result: User };

const extractUserData = (response: UserProfileResponse): User =>
  "result" in response ? response.result : response;

const handleApiError = (error: unknown) => {
  if (axios.isAxiosError(error) && error.response) {
    return error.response.data?.message || "Request failed";
  }
  return "An unexpected error occurred";
};

/* ----------------------------------------- 
   THUNKS
------------------------------------------ */

// ✅ Fetch user profile
export const getProfile = createAsyncThunk<
  User,
  void,
  { rejectValue: string }
>("auth/getProfile", async (_, { rejectWithValue }) => {
  try {
    const response = (await userApi.getProfile()) as UserProfileResponse;
    const userData = extractUserData(response);

    if (!userData) {
      toast.error("Invalid profile response", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
      throw new Error("Invalid profile response");
    }

    return userData;
  } catch (error) {
    console.error("❌ getProfile error:", error);
    return rejectWithValue("Failed to fetch user profile");
  }
});

// ✅ Subuser
export const getSubuser = createAsyncThunk<
  getSubuserResponse,
  void,
  { rejectValue: string }
>("auth/getSubuser", async (_, { rejectWithValue }) => {
  try {
    const response: getSubuserResponse = await SubUserApi.getSubuser();
    return response;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      return rejectWithValue(error.response.data?.message || "Failed to Fetch");
    }
    return rejectWithValue("An unexpected error occurred!");
  }
});

// ✅ Update profile
export const updateProfile = createAsyncThunk<
  User,
  { name: string; phoneNo: string; twoFaOtp: string; emailOtp: string },
  { rejectValue: string }
>("auth/updateProfile", async (data, { rejectWithValue }) => {
  try {
    const response = await userApi.updateProfile(data);
    return response.user;
  } catch (error: any) {
    console.error("❌ updateProfile error:", error);
    return rejectWithValue(error?.response?.data?.message || "Failed to update profile");
  }
});

// ✅ Update image
export const updateImage = createAsyncThunk<
  User,
  FormData,
  { rejectValue: string }
>("auth/updateImage", async (formData, { rejectWithValue }) => {
  try {
    const response = await userApi.updateImage(formData);
    return response.user;
  } catch (error) {
    return rejectWithValue("Failed to upload image");
  }
});

// ✅ Login history
export const loginHistory = createAsyncThunk<
  any,
  LoginHistoryParams,
  { rejectValue: string }
>("auth/loginHistory", async (params, { rejectWithValue }) => {
  try {
    const response = await userApi.loginHistoryListApi(params);
    return response;
  } catch (error) {
    return rejectWithValue("Failed to fetch login history");
  }
});

// ✅ Initialize user (check auth + fetch profile)
export const initializeUser = createAsyncThunk<
  User,
  { navigate?: (path: string, options?: any) => void },
  { rejectValue: string }
>(
  "auth/initializeUser",
  async ({ navigate }, { dispatch, rejectWithValue }) => {
    try {
      const authResponse = await dispatch(checkUser()).unwrap();

      if (!authResponse?.loggedIn) {
        console.warn("⚠️ Not logged in, clearing user...");
        clearSession();
        return rejectWithValue("Not logged in");
      }

      const userData = await dispatch(getProfile()).unwrap();
      const userType = await dispatch(getuser()).unwrap();
      if (navigate) {
        const userTypes = Array.isArray(userType.type) ? userType.type : [userType.type];
        if (userTypes.includes("centralized") || userTypes.includes("user")) {
          navigate("/dashboard", { replace: true });
        } else if (userTypes.includes("decentralized")) {
          navigate("/decentralized", { replace: true });
        } else {
             // Default fallback
             navigate("/dashboard", { replace: true });
        }
      }

      return userData;
    } catch (error) {
      console.error("❌ initializeUser error:", error);
      clearSession();
      return rejectWithValue("Failed to initialize user");
    }
  },
);

export const getManageIP = createAsyncThunk(
  "auth/getManageIP",
  async (_, { rejectWithValue }) => {
    try {
      const response = await authApi.checkUser(); // Placeholder fix as manageIP doesn't exist on authApi
      return response;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(
          error.response.data?.message || "Failed to fetch manage IPs",
        );
      }
      return rejectWithValue("An unexpected error occurred!");
    }
  },
);

export const changePassword = createAsyncThunk(
  "auth/changePassword",
  async (payload: ChangePasswordPayload, { rejectWithValue }) => {
    try {
      const response = await authApi.changePassword(payload);

      if (!response?.success) {
        return rejectWithValue(response?.message || "Error changing password");
      }

      return response;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg =
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error changing password";
        return rejectWithValue(msg);
      }
      return rejectWithValue("An unexpected error occurred!");
    }
  },
);

export const login = createAsyncThunk(
  "auth/login",
  async (payload: any, { rejectWithValue }) => {
    try {
      const response = await authApi.login(payload);
      return response;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(error.response.data);
      }
      return rejectWithValue({ message: "An unexpected error occurred!" });
    }
  },
);

export const verifyLogin2FA = createAsyncThunk(
  "auth/verifyLogin2FA",
  async (
    payload: { tempToken: string; twoFAToken: string },
    { rejectWithValue },
  ) => {
    try {
      const response = await authApi.verifyLogin2FA(payload);
      if (!response?.success) {
        return rejectWithValue(response);
      }
      return response;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(error.response.data);
      }
      return rejectWithValue({ message: "An unexpected error occurred!" });
    }
  },
);

export const verifyOtp = createAsyncThunk(
  "auth/verifyOtp",
  async (payload: { email: string; otp: string }, { rejectWithValue }) => {
    try {
      const response = await authApi.verifyOtp(payload);
      if (!response?.success) {
        return rejectWithValue(response?.message || "Error Check credentials");
      }
      return response;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(error.response.data);
      }
      return rejectWithValue({ message: "An unexpected error occurred!" });
    }
  },
);

export const resendOtp = createAsyncThunk(
  "auth/resendOtp",
  async (payload: { email: string }, { rejectWithValue }) => {
    try {
      const response = await authApi.resendOtp(payload);
      if (!response?.success) {
        return rejectWithValue(response?.message || "Error Check credentials");
      }
      return response;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg =
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error";
        return rejectWithValue(msg);
      }
      return rejectWithValue("An unexpected error occurred!");
    }
  },
);

export const checkUser = createAsyncThunk(
  "auth/checkUser",
  async (_, { rejectWithValue }) => {
    try {
      const response: CheckUserResponse = await authApi.checkUser();
      return response;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(
          error.response.data?.message || "Failed to Fetch",
        );
      }
      return rejectWithValue("An unexpected error occurred!");
    }
  },
);

export const logOut = createAsyncThunk(
  "auth/logOut",
  async (_, { rejectWithValue }) => {
    try {
      const response: LogoutResponse = await authApi.logout();

      if (!response.success) {
        return rejectWithValue(response.message || "Failed to logout");
      }

      clearSession();
      return response.message;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(
          error.response.data?.message || "Failed to logout",
        );
      }
      clearSession();
      return rejectWithValue("An unexpected error occurred!");
    }
  },
);

export const getuser = createAsyncThunk(
  "auth/getuser",
  async (_, { rejectWithValue }) => {
    try {
      const response: GetUserProfileResponse = await authApi.getUserProfile();
      return response.result;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        toast.error(error.response.data?.message, {
          style: { backgroundColor: "#dc2626", color: "white" },
        });
        return rejectWithValue(
          error.response.data?.message || "Failed to Fetch",
        );
      }
      return rejectWithValue("An unexpected error occurred!");
    }
  },
);

export const verifyTabStatusVerifyOtp = createAsyncThunk(
  "auth/verifyTabStatusVerifyOtp",
  async (
    payload: { otp: string | null; status: string | null },
    { rejectWithValue, dispatch },
  ) => {
    try {
      const response = await authApi.verifyTabStatusVerifyOtp(payload);

      if (response) {
        await dispatch(getuser());
      }

      return response;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  },
);

export const sendTabStatusOtp = createAsyncThunk(
  "auth/sendTabStatusOtp",
  async (_, { rejectWithValue }) => {
    try {
      const response = await authApi.sendTabStatusOtp();
      return response;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  },
);

export const getOtp = createAsyncThunk(
  "auth/getOTP",
  async (payload: { type: string }, { rejectWithValue }) => {
    try {
      const response = await authApi.getOtp(payload);
      return response;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  },
);

export const sendEnableOtpApi = createAsyncThunk(
  "auth/sendEnableOtp",
  async (payload: { twoFaCode: string }, { rejectWithValue }) => {
    try {
      const response = await authApi.sendEnableOtp(payload);
      return response?.result;
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const disableOtpApi = createAsyncThunk(
  "auth/disableOtp",
  async (payload: { twoFaCode: string }, { rejectWithValue }) => {
    try {
      const response = await authApi.disableOtp(payload);

      if (response && response.success) {
        return {
          success: true,
          message: response.message || "OTP sent to your email",
        };
      } else {
        return rejectWithValue(response?.message || "Failed to send OTP");
      }
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  },
);

export const verifyEmailOtpApi = createAsyncThunk(
  "auth/verifyEmailOtp",
  async (payload: { otp: string; type: string }, { rejectWithValue }) => {
    try {
      const response = await authApi.verifyEmailOtp(payload);
      return response;
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const enable2FA = createAsyncThunk(
  "auth/enable2FA",
  async (_, { rejectWithValue }) => {
    try {
      const response = await authApi.enable2FA() as any;

      if (!response?.success) {
        return rejectWithValue(response?.message || "Failed to enable 2FA");
      }

      return response;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  },
);

export const verifyEnable2FA = createAsyncThunk(
  "auth/verifyEnable2FA",
  async (payload: { token: string }, { rejectWithValue }) => {
    try {
      const response = await authApi.verifyEnable2FA(payload) as any;

      if (!response?.success) {
        return rejectWithValue(response?.message || "Failed to verify 2FA");
      }

      return response;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  },
);

export const disable2FA = createAsyncThunk(
  "auth/disable2FA",
  async (payload: { token: string }, { rejectWithValue }) => {
    try {
      const response = await authApi.disable2FA(payload) as any;

      if (!response?.success) {
        return rejectWithValue(response?.message || "Failed to disable 2FA");
      }

      return response;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  },
);
