import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { MeasurementAMM } from "../../services/api";
import {
  getRecordSwapPayload,
  MeasurementPayload
} from "../../types";

interface BotState {
  loading: boolean;
  bot: any;
  error: string | null;
}

const initialState: BotState = {
  loading: false,
  bot: null,
  error: null,
};

export const manualtrade = createAsyncThunk(
  "trade/manual",
  async (payload: MeasurementPayload, { rejectWithValue }) => {
    try {
      // Call API with 3-minute timeout only for this request
      const response = await MeasurementAMM.Measurement(payload);

      const data: any = response;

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


export const getRecordSwap = createAsyncThunk(
  "trade/manual",
  async (payload: getRecordSwapPayload, { rejectWithValue }) => {
    try {
      const response = await MeasurementAMM.getRecordSwap(payload);

      const data: any = response;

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

export const getPriceAmount = createAsyncThunk(
  "get/price",
  async (_, { rejectWithValue }) => {
    try {
      const response: any = await MeasurementAMM.getPrice();
      return response;
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(
          error.response.data?.message || "Failed to Fetch"
        );
      }
      return rejectWithValue(error?.message || "An unexpected error occurred!");
    }
  }
);

const tradeSlice = createSlice({
  name: "bot",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(manualtrade.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(manualtrade.fulfilled, (state, action) => {
        state.loading = false;
        state.bot = action.payload;
      })
      .addCase(manualtrade.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // builder
    //   .addCase(UpdateStatus.pending, (state) => {
    //     state.loading = true;
    //     state.error = null;
    //   })
    //   .addCase(UpdateStatus.fulfilled, (state, action) => {
    //     state.loading = false;
    //     state.bot = action.payload;
    //   })
    //   .addCase(UpdateStatus.rejected, (state, action) => {
    //     state.loading = false;
    //     state.error = action.payload as string;
    //   });
  },
});

export default tradeSlice.reducer;
