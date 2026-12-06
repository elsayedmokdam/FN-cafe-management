import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface PublicUser {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  status: string;
  role: {
    _id: string;
    slug: string;
    nameEn: string;
    nameAr: string;
    isSystem: boolean;
  } | null;
  isAdmin: boolean;
  permissions: string[];
  preferences?: { language?: "ar" | "en"; theme?: "light" | "dark" | "system" };
}

interface UserState {
  profile: PublicUser | null;
}

const initialState: UserState = { profile: null };

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUserProfile: (state, action: PayloadAction<PublicUser | null>) => {
      state.profile = action.payload;
    },
  },
});

export const { setUserProfile } = userSlice.actions;
export default userSlice.reducer;
