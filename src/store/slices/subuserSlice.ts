import axios from "axios";
import { SubUserApi } from "../../services/api";
import { CreateSubuserPayload, Subuser, SubUserPayload, SubuserResponse } from "../../types";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";


export interface SubUserState {
  subuserData: Subuser | null;
  loading: boolean;
  error: String | null;

  successMessage: String | null;
}
const initialState: SubUserState = {
  subuserData: null,
  loading: false,
  error: null,
  successMessage: null,
};

// export const createSubUser = createAsyncThunk<
//   SubuserResponse,
//   CreateSubuserPayload,
//   { rejectValue: string }
// >("subuser/createSubUser", async (payload, thunkAPI) => {
//   try {
//     const response = await SubUserApi.createSubUser(payload);
//     return response;
//   } catch (error: any) {
//     return thunkAPI.rejectWithValue(
//       error.response?.data?.message || "Failed to create subuser"
//     );
//   }
// });
export const createSubUser = createAsyncThunk(
    "auth/login",
    async (payload: SubUserPayload, { rejectWithValue }) => {
      try {
        const response = await SubUserApi.createSubUser(payload);
  
        const data = response;
  
        if (!data?.success) {
          return rejectWithValue(data?.message || "Error Check credentials");
        }
  
        return data;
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
    }
  );
const subuserSlice = createSlice({
  name: "subuser",
  initialState,
  reducers: {
    setSubUser: (state, action: PayloadAction<SubUserPayload>) => {
      state.subuserData = action.payload;
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
      state.loading = false;
    },
    clearSubUserSuccessMessage: (state) => {
      state.successMessage = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Pending
      .addCase(createSubUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      });
  },
});
export const { setSubUser, setLoading, clearSubUserSuccessMessage } =
  subuserSlice.actions;
export default subuserSlice.reducer;
