import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { CreateRobotApi, } from "../../services/api";
import {
  CreateRobotPayload,
  CreateRobotResponse,
  GetRobotPayload,
  GetRobotResponse,
  RobotUpdateStatusPayload,
  UpdateStatusResponse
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

export const createRobotApi = createAsyncThunk<
  CreateRobotResponse,     
  CreateRobotPayload,      
  { rejectValue: string } 
>(
  "create/Robot",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await CreateRobotApi.createRobot(payload);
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


export const getRobot = createAsyncThunk(
  "get/Robot",
  async (payload : GetRobotPayload, { rejectWithValue }) => {
    try {
      const response: GetRobotResponse = await CreateRobotApi.GetRobot(payload);
      return response;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(
          error.response.data?.message || "Failed to Fetch"
        );
      }
      return rejectWithValue("An unexpected error occurred!");
    }
  }
);
export const updateStatusAPI = createAsyncThunk(
  "update/Status",
  async (payload : RobotUpdateStatusPayload, { rejectWithValue }) => {
    try {
      const response: UpdateStatusResponse = await CreateRobotApi.UpdateStatus(payload);
      return response;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(
          error.response.data?.message || "Failed to Fetch"
        );
      }
      return rejectWithValue("An unexpected error occurred!");
    }
  }
);

const createRobotSlice = createSlice({
  name: "bot",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createRobotApi.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRobotApi.fulfilled, (state, action) => {
        state.loading = false;
        state.bot = action.payload;
      })
      .addCase(createRobotApi.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(getRobot.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRobot.fulfilled, (state, action) => {
        state.loading = false;
        state.bot = action.payload;
      })
      .addCase(getRobot.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default createRobotSlice.reducer;
