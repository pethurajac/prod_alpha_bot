import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice"
import botReducer from "./slices/botSlice"
import sidebarReducer from "./slices/sidebarSlice";
import createRobotReducer from "./slices/createRobotSlice";
import layoutReducer from "./slices/layoutSlice";
import tradeReducer from "./slices/tradeSlice";
import notificationReducer from "./slices/notificationSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    bot: botReducer,
    sidebar: sidebarReducer,
    createRobot:createRobotReducer,
    layout: layoutReducer,
    trade: tradeReducer,
    notifications: notificationReducer,
  },
});

// ✅ Inferred types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;