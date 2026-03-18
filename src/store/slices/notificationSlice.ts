import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AMMBots, MMBots } from "../../services/api";
import { toast } from "sonner";

type BotType = "mmbot" | "ammbot";

export interface Notification {
  id: string;
  message: string;
  seen: boolean;
  createdAt: string;
  botType: BotType;
  type?: "success" | "warning" | "error" | "info";
}

// -----------------------------------------------------
// FETCH NOTIFICATIONS (Initial Load)
// -----------------------------------------------------
export const fetchNotifications = createAsyncThunk(
  "notifications/fetch",
  async (botType: BotType, {rejectWithValue}) => {
    try {
      let res:any;

      if (botType === "mmbot") {
        res = await MMBots.getNotifications();
      } else {
        res = await AMMBots.getNotifications();
      }
      
      return {
        notificationCount: res.notificationCount ?? 0,
        result: (res.result || []).map((item: any) => ({
          id: String(item.id),
          message: item.reason || item.message,
          seen: item.seen ?? false,
          createdAt: item.datetime || item.createdAt || new Date().toISOString(),
          botType,
          type: item.type || "info",
        })),
      };
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data || "Error fetching notifications"
      );
    }
  }
);

// -----------------------------------------------------
// MARK AS READ
// -----------------------------------------------------
export const markNotificationRead = createAsyncThunk(
  "notifications/markNotificationRead",
  async (
    { id, botType }: { id: string; botType: BotType },
    thunkAPI
  ) => {
    try {
      let res:any;
      
      if (botType === "mmbot") {
        res = await MMBots.readNotification(id);
      } else {
        res = await AMMBots.readNotification(id);
      }

      toast.success(res.message, {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
      return { id };
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data || "Error marking notification read"
      );
    }
  }
);

// -----------------------------------------------------
// MARK ALL AS READ
// -----------------------------------------------------
export const markAllNotificationsRead = createAsyncThunk(
  "notifications/markAllNotificationsRead",
  async (botType: BotType, thunkAPI) => {
    try {
      let res:any;
      if (botType === "mmbot") {
        res = await MMBots.readAllNotification({ markAll: true }); 
      } else {
        res = await AMMBots.readAllNotification();
      }
      toast.success(res.message, {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
      return true;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(
        err.response?.data || "Error marking all notifications read"
      );
    }
  }
);

// -----------------------------------------------------
// REDUX SLICE
// -----------------------------------------------------
const notificationSlice = createSlice({
  name: "notifications",
  initialState: {
    list: { notificationCount: 0, result: [] as Notification[] },
    loading: false,
  },
  reducers: {
    // Add new notification from WebSocket
    addNotification: (state, action: PayloadAction<Notification>) => {
      state.list.result.unshift(action.payload);
      if (!action.payload.seen) {
        state.list.notificationCount += 1;
      }
    },
    
    // Update notification count from WebSocket
    updateNotificationCount: (state, action: PayloadAction<number>) => {
      state.list.notificationCount = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchNotifications.rejected, (state) => {
        state.loading = false;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const id = action.payload.id;
        const target = state.list.result.find((n) => n.id === id);
        
        if (target && !target.seen) {
          target.seen = true;
          state.list.notificationCount = Math.max(
            state.list.notificationCount - 1,
            0
          );
        }
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.list.result.forEach((n) => {
          n.seen = true;
        });
        state.list.notificationCount = 0;
      });
  },
});

export const { addNotification, updateNotificationCount } = notificationSlice.actions;
export default notificationSlice.reducer;
