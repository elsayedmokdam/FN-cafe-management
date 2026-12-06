import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UiState {
  privacy: boolean;
  unreadNotifications: number;
  currency: string;
  cafeNameAr: string;
  cafeNameEn: string;
}

const initialState: UiState = {
  privacy: false,
  unreadNotifications: 0,
  currency: "EGP",
  cafeNameAr: "كافيه برو كرافت",
  cafeNameEn: "BrewCraft Cafe",
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setPrivacy: (state, action: PayloadAction<boolean>) => {
      state.privacy = action.payload;
    },
    setUnread: (state, action: PayloadAction<number>) => {
      state.unreadNotifications = action.payload;
    },
    setBranding: (
      state,
      action: PayloadAction<{ currency: string; cafeNameAr: string; cafeNameEn: string }>,
    ) => {
      state.currency = action.payload.currency;
      state.cafeNameAr = action.payload.cafeNameAr;
      state.cafeNameEn = action.payload.cafeNameEn;
    },
  },
});

export const { setPrivacy, setUnread, setBranding } = uiSlice.actions;
export default uiSlice.reducer;
