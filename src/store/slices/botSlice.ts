import { createAsyncThunk, createSelector, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "sonner";
import {
  adminApi,
  AMMBots,
  botApi,
  CreateRobotApi,
  DynamicBot,
  MMBots,
} from "../../services/api";
import {
  BotRecordSwapPayload,
  CreateBotPayload,
  createExchangePayload,
  deleteExchangePayload,
  GetBotResponse,
  getExchangeListResponse,
  updateExchangePayload,
  UpdateStatusPayload,
} from "../../types";

interface BotState {
  loading: boolean; // used by bot create/update actions
  botDetailsLoading: boolean; // separate loading for bot detail
  statusUpdataLoading: boolean;
  bot: any;
  exchange: getExchangeListResponse | null;
  botDetails: any;
  error: string | null; // for create/update
  botDetailsError: string | null; // separate error for bot details
  activeCommonBotId: string | null;
  activeStrategyBotId: string | null;
}

const initialState: BotState = {
  loading: false,
  botDetailsLoading: false,
  statusUpdataLoading: false,
  bot: null,
  exchange: null,
  botDetails: null,
  error: null,
  botDetailsError: null,
  activeCommonBotId: null,
  activeStrategyBotId: null,
};

export const createBot = createAsyncThunk(
  "create/bot",
  async (payload: CreateBotPayload, { rejectWithValue }) => {
    try {
      const response = await MMBots.createBot(payload);

      const data = response;

      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error Check credentials");
      }

      return data;
    } catch (error) {
      // console.error("error111111",error.response.data.msg)
      if (axios.isAxiosError(error)) {
        const msg =
          error?.response?.data.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error";
        toast.error(msg, {
          style: { backgroundColor: "#dc2626", color: "white" },
        });
        return rejectWithValue(msg);
      }

      return rejectWithValue("An unexpected error occurred!");
    }
  }
);
export const priceChartData = createAsyncThunk(
  "show/priceChartData",
  async (payload: CreateBotPayload, { rejectWithValue }) => {
    try {
      const response = await MMBots.priceChartData(payload);

      const data = response;

      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error Check credentials");
      }

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg =
          error?.response?.data.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error";
        toast.error(msg, {
          style: { backgroundColor: "#dc2626", color: "white" },
        });
        return rejectWithValue(msg);
      }

      return rejectWithValue("An unexpected error occurred!");
    }
  }
);
export const selectExchanges = createSelector(
  [(state: any) => state.bot.exchange],
  (exchange) => exchange?.data ?? []
);

export const priceVolumeData = createAsyncThunk(
  "show/priceVolumeData",
  async (payload: CreateBotPayload, { rejectWithValue }) => {
    try {
      const response = await MMBots.priceVolumeData(payload);

      const data = response;

      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error Check credentials");
      }

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg =
          error?.response?.data.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error";
        return rejectWithValue(msg);
      }

      return rejectWithValue("An unexpected error occurred!");
    }
  }
);
export const updateBot = createAsyncThunk(
  "Update/bot",
  async (payload: CreateBotPayload, { rejectWithValue }) => {
    try {
      const response = await MMBots.updateBot(payload);

      const data = response;

      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error Check credentials");
      }

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg =
          error?.response?.data.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error";
        return rejectWithValue(msg);
      }

      return rejectWithValue("An unexpected error occurred!");
    }
  }
);
export const createExchange = createAsyncThunk(
  "exchange/bot",
  async (payload: createExchangePayload, { rejectWithValue }) => {
    try {
      const response = await botApi.createExchange(payload);

      const data = response;

      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error Check credentials");
      }

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg =
          error?.response?.data.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error";
        return rejectWithValue(msg);
      }

      return rejectWithValue("An unexpected error occurred!");
    }
  }
);
export const updateExchange = createAsyncThunk(
  "updateExchange/bot",
  async (payload: updateExchangePayload, { rejectWithValue }) => {
    try {
      const response = await botApi.updateExchange(payload);

      const data = response;

      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error Check credentials");
      }

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg =
          error?.response?.data.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error";
        return rejectWithValue(msg);
      }
      

      return rejectWithValue("An unexpected error occurred!");
    }
  }
);
export const deleteExchange = createAsyncThunk(
  "deleteExchange/bot",
  async (payload: deleteExchangePayload, { rejectWithValue }) => {
    try {
      const response = await botApi.deleteExchange(payload);

      const data = response;

      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error Check credentials");
      }

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg =
          error?.response?.data.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error";
        return rejectWithValue(msg);
      }

      return rejectWithValue("An unexpected error occurred!");
    }
  }
);
export const changeWalletAddress = createAsyncThunk(
  "AMM/changeWalletAddress",
  async (payload: any, { rejectWithValue }) => {
    try {
      const response = await AMMBots.changeWalletAddress(payload);

      const data: any = response;

      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error Check credentials");
      }

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg =
          error?.response?.data.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error";
        return rejectWithValue(msg);
      }

      return rejectWithValue("An unexpected error occurred!");
    }
  }
);
export const withdraw = createAsyncThunk<any, any>(
  "AMM/withdraw",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await AMMBots.withdraw(payload, {
        timeout: 180000,
      });
      const data: any = response;
      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error Check credentials");
      }
      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg =
          error?.response?.data.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error";

        return rejectWithValue(msg);
      }

      return rejectWithValue("An unexpected error occurred!");
    }
  }
);
export const getBotOrders = createAsyncThunk(
  "get/getBotOrders",
  async (payload: any, { rejectWithValue }) => {
    try {
      const response = await MMBots.getBotOrders(payload);

      const data = response;

      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error Check credentials");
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

export const exchangeList = createAsyncThunk<getExchangeListResponse, any>(
  "get/exchangeList",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await botApi.exchangeList(payload);
      return response;
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(
          error.response.data?.message || "Failed to Fetch"
        );
      }
      return rejectWithValue(error?.message || "Unexpected Error!");
    }
  }
);

export const WalletPrice = createAsyncThunk(
  "get/walletPrice",
  async (_, { rejectWithValue }) => {
    try {
      const response = await botApi.getWallat();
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

export const getBot = createAsyncThunk(
  "get/bot",
  async (_, { rejectWithValue }) => {
    try {
      const response: GetBotResponse = await MMBots.getBot();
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
// export const getBotOrders = createAsyncThunk(
//   "get/getBotOrders",
//   async (_, { rejectWithValue }) => {
//     try {
//       const response: GetBotResponse = await MMBots.getBotOrders();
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

export const balanceAddressArray = createAsyncThunk(
  "get/balanceAddressArray",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await AMMBots.balanceAddressArray(payload);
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

// export const getBot = createAsyncThunk(
//   "get/bot",
//   async (payload: GetBotPayload, { rejectWithValue }) => {
//     try {
//       const response = await MMBots.getBot(payload);

//       const data = response;

//       if (!data?.success) {
//         return rejectWithValue(data?.msg || "Error Check credentials");
//       }

//       return data;
//     } catch (error) {
//       if (axios.isAxiosError(error)) {
//         const msg =
//           error.response?.data?.errors?.[0]?.msg ||
//           error.response?.data?.message ||
//           "Error";
//         return rejectWithValue(msg);
//       }

//       return rejectWithValue("An unexpected error occurred!");
//     }
//   }
// );
export const UpdateStatus = createAsyncThunk(
  "updateStatus/bot",
  async (payload: UpdateStatusPayload, { rejectWithValue }) => {
    try {
      const response = await MMBots.UpdateStatus(payload);

      const data = response;

      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error Check credentials");
      }

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg =
          error.response?.data?.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error";
        return rejectWithValue(msg);
      }

      return rejectWithValue("An unexpected error occurred!");
    }
  }
);

export const updateBotStopReasonStatus = createAsyncThunk(
  "updateBotStopReasonStatus/bot",
  async (payload: { id: string; stopReasonStatus: boolean }, { rejectWithValue }) => {
    try {
      const response = await MMBots.updateBotStopReasonStatus(payload);

      const data = response;

      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error clearing stop reason");
      }

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg =
          error.response?.data?.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error";
        return rejectWithValue(msg);
      }

      return rejectWithValue("An unexpected error occurred!");
    }
  }
);

export const updateBotStatus = createAsyncThunk(
  "updateBotStatus/bot",
  async (payload: { strategy: string; status: string }, { rejectWithValue }) => {
    try {
      const response = await MMBots.updateBotStatus(payload);

      const data = response;

      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error updating bot status");
      }

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg =
          error.response?.data?.msg ||
          error.response?.data?.errors?.[0]?.msg ||
          error.response?.data?.message ||
          "Error";
        return rejectWithValue(msg);
      }

      return rejectWithValue("An unexpected error occurred!");
    }
  }
);

export const GetBotRecordSwap = createAsyncThunk(
  "getBotRecordSwap/bot",
  async (payload: BotRecordSwapPayload, { rejectWithValue }) => {
    try {
      const response = await CreateRobotApi.getBotRecordSwap(payload);

      const data: any = response;

      if (!data?.success) {
        return rejectWithValue(data?.msg || "Error Check credentials");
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
export const GetBotDetails = createAsyncThunk(
  "/user/getbotdetails",
  async (type: string, { rejectWithValue }) => {
    try {
      const res = await DynamicBot.getBotDetails(type);
      return res; // 🔥 MUST return here
    } catch (error: any) {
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
// export const priceChartData = createAsyncThunk(
//   "show/priceChartData",
//   async (payload: CreateBotPayload, { rejectWithValue }) => {
//     try {
//       const response = await MMBots.priceChartData(payload);

//       const data = response;

//       if (!data?.success) {
//         return rejectWithValue(data?.msg || "Error Check credentials");
//       }

//       return data;
//     } catch (error) {
//       if (axios.isAxiosError(error)) {
//         const msg =
//           error.response?.data?.errors?.[0]?.msg ||
//           error.response?.data?.message ||
//           "Error";
//         return rejectWithValue(msg);
//       }

//       return rejectWithValue("An unexpected error occurred!");
//     }
//   }
// );
// export const priceVolumeData = createAsyncThunk(
//   "show/priceVolumeData",
//   async (payload: CreateBotPayload, { rejectWithValue }) => {
//     try {
//       const response = await MMBots.priceVolumeData(payload);

//       const data = response;

//       if (!data?.success) {
//         return rejectWithValue(data?.msg || "Error Check credentials");
//       }

//       return data;
//     } catch (error) {
//       if (axios.isAxiosError(error)) {
//         const msg =
//           error.response?.data?.errors?.[0]?.msg ||
//           error.response?.data?.message ||
//           "Error";
//         return rejectWithValue(msg);
//       }

//       return rejectWithValue("An unexpected error occurred!");
//     }
//   }
// );

export const changewalletto = createAsyncThunk(
  "user/changeWallet",
  async (payload: { address: string, emailOtp: string }, { rejectWithValue }) => {
    try {
      const res = await botApi.changewalletto(payload); // <-- send as object
      return res;
    } catch (error: any) {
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
export const getAllUserApi = createAsyncThunk(
  "user/getAllUser",
  async (_, { rejectWithValue }) => {
    try {
      const res = await adminApi.getAllUser();
      return res;
    } catch (error: any) {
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
const botSlice = createSlice({
  name: "bot",
  initialState,
  reducers: {
    setActiveCommonBot: (state, action) => {
    state.activeCommonBotId = action.payload;
  },
  clearActiveCommonBot: (state) => {
    state.activeCommonBotId = null;
  },

  setActiveStrategyBot: (state, action) => {
    state.activeStrategyBotId = action.payload;
  },
  clearActiveStrategyBot: (state) => {
    state.activeStrategyBotId = null;
  },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createBot.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBot.fulfilled, (state, action) => {
        state.loading = false;
        state.bot = action.payload;
      })
      .addCase(createBot.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    builder
      .addCase(priceChartData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(priceChartData.fulfilled, (state, action) => {
        state.loading = false;
        state.bot = action.payload;
      })
      .addCase(priceChartData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    builder
      .addCase(createExchange.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createExchange.fulfilled, (state, action) => {
        state.loading = false;
        state.bot = action.payload;
      })
      .addCase(createExchange.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    builder
      .addCase(exchangeList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(exchangeList.fulfilled, (state, action) => {
        state.loading = false;
        state.exchange = action.payload;
      })
      .addCase(exchangeList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    builder
      .addCase(WalletPrice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(WalletPrice.fulfilled, (state, action) => {
        state.loading = false;
        state.bot = action.payload;
      })
      .addCase(WalletPrice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    builder
      .addCase(getBot.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBot.fulfilled, (state, action) => {
        state.loading = false;
        state.bot = action.payload;
      })
      .addCase(getBot.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(UpdateStatus.pending, (state) => {
        state.statusUpdataLoading = true;
        state.error = null;
      })
      .addCase(UpdateStatus.fulfilled, (state, action) => {
        state.statusUpdataLoading = false;
        state.bot = action.payload;
      })
      .addCase(UpdateStatus.rejected, (state, action) => {
        state.statusUpdataLoading = false;
        state.error = action.payload as string;
      });
    builder
      .addCase(GetBotRecordSwap.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(GetBotRecordSwap.fulfilled, (state, action) => {
        state.loading = false;
        state.bot = action.payload;
      })
      .addCase(GetBotRecordSwap.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
    builder
      .addCase(GetBotDetails.pending, (state) => {
        state.botDetailsLoading = true;
        state.botDetailsError = null;
      })
      .addCase(GetBotDetails.fulfilled, (state, action) => {
        state.botDetailsLoading = false;
        state.botDetails = action.payload;
      })
      .addCase(GetBotDetails.rejected, (state, action) => {
        state.botDetailsLoading = false;
        state.botDetailsError = action.payload as string;
      });
  },
});

export const {
  setActiveCommonBot,
  clearActiveCommonBot,
  setActiveStrategyBot,
  clearActiveStrategyBot,
} = botSlice.actions;

export default botSlice.reducer;
export const selectExchangeList = (state: { bot: BotState }) =>
  state.bot.exchange;
