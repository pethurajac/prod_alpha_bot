import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type LayoutMode = "centralized" | "decentralized";

interface LayoutState {
  layoutMode: LayoutMode;
}

const initialState: LayoutState = {
  layoutMode: "centralized", // default
};

const layoutSlice = createSlice({
  name: "layout",
  initialState,
  reducers: {
    setLayoutMode(state, action: PayloadAction<LayoutMode>) {
      state.layoutMode = action.payload;
    },
    toggleLayoutMode(state) {
      state.layoutMode =
        state.layoutMode === "centralized"
          ? "decentralized"
          : "centralized";
    },
  },
});

export const { setLayoutMode, toggleLayoutMode } = layoutSlice.actions;
export default layoutSlice.reducer;
