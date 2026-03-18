import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface SidebarState {
  open: boolean;
  openMobile: boolean;
  isMobile: boolean;
}

const loadSidebarState = (): SidebarState => {
  try {
    const saved = localStorage.getItem("sidebar_state");
    if (saved) return JSON.parse(saved) as SidebarState;
  } catch {
    // ignore parse errors
  }
  return { open: true, openMobile: false, isMobile: false };
};

const initialState: SidebarState = loadSidebarState();

const sidebarSlice = createSlice({
  name: "sidebar",
  initialState,
  reducers: {
    setOpen: (state, action: PayloadAction<boolean>) => {
      state.open = action.payload;
      localStorage.setItem("sidebar_state", JSON.stringify(state));
    },
    toggleOpen: (state) => {
      state.open = !state.open;
      localStorage.setItem("sidebar_state", JSON.stringify(state));
    },
    setMobile: (state, action: PayloadAction<boolean>) => {
      state.isMobile = action.payload;
    },
    setOpenMobile: (state, action: PayloadAction<boolean>) => {
      state.openMobile = action.payload;
    },
    toggleOpenMobile: (state) => {
      state.openMobile = !state.openMobile;
    },
  },
});

export const {
  setOpen,
  toggleOpen,
  setMobile,
  setOpenMobile,
  toggleOpenMobile,
} = sidebarSlice.actions;

export default sidebarSlice.reducer;
