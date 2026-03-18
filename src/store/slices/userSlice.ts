// import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
// import axios from "axios";
// import { SubUserApi, userApi } from "../../../src/services/api";
// import {
//   getSubuserResponse,
//   LoginHistoryParams,
//   User,
//   UserState,
// } from "../../types";
// import { checkUser, logout, getProfile } from "./authSlice";
// import { toast } from "sonner";

// type UserProfileResponse = User | { result: User };

// const initialState: UserState = {
//   user: null,
//   loading: false,
//   error: null,
//   successMessage: null,
//   viewingOwnProfile: false,
//   view2FA: false,
//   viewEmailVerification: false,
//   loginHistory: [],
// };

// const extractUserData = (response: UserProfileResponse): User =>
//   "result" in response ? response.result : response;

// // -------------------- Thunks --------------------

// // ✅ Fetch user profile separately
// export const getUserProfile = createAsyncThunk<
//   User,
//   void,
//   { rejectValue: string }
// >("user/getUserProfile", async (_, { rejectWithValue }) => {
//   try {
//     const response = (await userApi.getProfile()) as UserProfileResponse;
//     const userData = extractUserData(response);
//     if (!userData) {
//       toast.error("Invalid profile response");
//       throw new Error("Invalid profile response");
//     }
//     return userData;
//   } catch (error) {
//     console.error("❌ getUserProfile error:", error);
//     return rejectWithValue("Failed to fetch user profile");
//   }
// });

// export const getSubuser = createAsyncThunk(
//   "subuser/getSubuser",
//   async (_, { rejectWithValue }) => {
//     try {
//       const response: getSubuserResponse = await SubUserApi.getSubuser();
//       return response;
//     } catch (error) {
//       if (axios.isAxiosError(error) && error.response) {
//         return rejectWithValue(
//           error.response.data?.message || "Failed to Fetch"
//         );
//       }
//       return rejectWithValue("An unexpected error occurred!");
//     }
//   }
// );
// export const updateProfile = createAsyncThunk<
//   User,
//   { name: string; phoneNo: string; otp: string },
//   { rejectValue: string }
// >("user/updateProfile", async (data, { rejectWithValue }) => {
//   try {
//     const response = await userApi.updateProfile(data);
//     return response.user;
//   } catch (error) {
//     console.error("❌ updateProfile error:", error);
//     return rejectWithValue("Failed to update profile");
//   }
// });

// export const updateImage = createAsyncThunk<
//   User,
//   FormData,
//   { rejectValue: string }
// >("user/updateImage", async (formData, { rejectWithValue }) => {
//   try {
//     const response = await userApi.updateImage(formData);
//     return response.user;
//   } catch (error) {
//     return rejectWithValue("Failed to upload image");
//   }
// });
// export const loginHistory = createAsyncThunk<
//   any,
//   LoginHistoryParams,
//   { rejectValue: string }
// >("user/loginHistory", async (params, { rejectWithValue }) => {
//   try {
//     const response = await userApi.loginHistoryListApi(params);
//     return response; // UI expects res.data, so OK
//   } catch (error) {
//     return rejectWithValue("Failed to fetch login history");
//   }
// });

// export const initializeUser = createAsyncThunk<
//   User,
//   { navigate?: (path: string, options?: any) => void },
//   { rejectValue: string }
// >(
//   "user/initializeUser",
//   async ({ navigate }, { dispatch, rejectWithValue }) => {
//     try {
//       // ✅ Dispatch the checkUser thunk from authSlice
//       const authResponse = await dispatch(checkUser()).unwrap();
//       // setUserAllType(authResponse?.user?.type)

//       // ✅ If the user is not logged in or invalid, clear session
//       if (!authResponse?.loggedIn) {
//         console.warn("⚠️ Not logged in, clearing user...");
//         dispatch(logout());
//         return rejectWithValue("Not logged in");
//       }

//       // ✅ Fetch user profile (from userApi)
//       const userData = await dispatch(getUserProfile()).unwrap();

//       // ✅ Redirect based on user type
//       if (navigate) {
//         if (userData.type === "centralized") {
//           navigate("/", { replace: true });
//         } else if (userData.type === "decentralized") {
//           navigate("/decentralized", { replace: true });
//         }
//       }

//       return userData;
//     } catch (error) {
//       console.error("❌ initializeUser error:", error);
//       dispatch(logout());
//       return rejectWithValue("Failed to initialize user");
//     }
//   }
// );
// const userSlice = createSlice({
//   name: "user",
//   initialState,
//   reducers: {
//     setUser: (state, action: PayloadAction<User>) => {
//       state.user = action.payload;
//       state.error = null;
//     },
//     clearUser: (state) => {
//       state.user = null;
//       state.error = null;
//     },
//     setUserLoading: (state, action: PayloadAction<boolean>) => {
//       state.loading = action.payload;
//     },
//     setUserError: (state, action: PayloadAction<string | null>) => {
//       state.error = action.payload;
//     },
//     updateUserProfile: (state, action: PayloadAction<Partial<User>>) => {
//       if (state.user) {
//         state.user = { ...state.user, ...action.payload };
//       }
//     },
//     setTransactionPinStatus: (state, action: PayloadAction<boolean>) => {
//       if (state.user) {
//         state.user.hasTransactionPin = action.payload ? "true" : "false";
//       }
//     },
//     clearUserSuccessMessage: (state) => {
//       state.successMessage = null;
//     },
//     clearUserError: (state) => {
//       state.error = null;
//     },
//     setViewingOwnProfile: (state, action: PayloadAction<boolean>) => {
//       state.viewingOwnProfile = action.payload;
//     },
//     setView2FA: (state, action: PayloadAction<boolean>) => {
//       state.view2FA = action.payload;
//     },
//     setViewEmailVerification: (state, action: PayloadAction<boolean>) => {
//       state.viewEmailVerification = action.payload;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       // initializeUser
//       .addCase(initializeUser.pending, (state) => {
//         state.loading = true;
//       })
//       .addCase(initializeUser.fulfilled, (state, action) => {
//         state.loading = false;
//         state.user = action.payload;
//         state.error = null;
//       })
//       .addCase(initializeUser.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload as string;
//       });
//     builder
//       // getUserProfile
//       .addCase(getUserProfile.pending, (state) => {
//         state.loading = true;
//       })
//       .addCase(getUserProfile.fulfilled, (state, action) => {
//         state.loading = false;
//         state.user = action.payload;
//         state.error = null;
//       })
//       .addCase(getUserProfile.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload as string;
//         state.user = null
//       });
//     builder
//       .addCase(loginHistory.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(loginHistory.fulfilled, (state, action) => {
//         state.loginHistory = action.payload;
//         state.error = null;
//         state.loading = false;
//       })
//       .addCase(loginHistory.rejected, (state, action) => {
//         state.error = action.payload as string;
//         state.loading = false;
//       });
//     builder
//       .addCase(updateImage.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(updateImage.fulfilled, (state, action) => {
//         state.error = null;
//         state.loading = false;
//       })
//       .addCase(updateImage.rejected, (state, action) => {
//         // Store the error payload
//         state.error = action.payload || "Unknown error occurred";
//         state.loading = false;
//       });
    
//     // ✅ Listen to authSlice getProfile to sync user data
//     builder
//       .addCase(getProfile.fulfilled, (state, action) => {
//         state.user = action.payload;
//         state.error = null;
//       })
//       .addCase(getProfile.rejected, (state) => {
//         // Don't clear user on profile fetch failure, keep existing data
//         state.error = "Failed to refresh profile";
//       });
//   },
// });

// export const {
//   setUser,
//   clearUser,
//   setUserLoading,
//   setUserError,
//   updateUserProfile,
//   setTransactionPinStatus,
//   clearUserSuccessMessage,
//   clearUserError,
//   setViewingOwnProfile,
//   setView2FA,
//   setViewEmailVerification
// } = userSlice.actions;

// export default userSlice.reducer;
