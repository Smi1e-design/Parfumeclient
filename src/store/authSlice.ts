import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserSession } from "../types";

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: UserSession | null;
};

const initialState: AuthState = {
  accessToken: localStorage.getItem("perfume_access_token"),
  refreshToken: localStorage.getItem("perfume_refresh_token"),
  user: localStorage.getItem("perfume_user")
    ? JSON.parse(localStorage.getItem("perfume_user") as string)
    : null
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<AuthState>) {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.user = action.payload.user;

      if (action.payload.accessToken) {
        localStorage.setItem("perfume_access_token", action.payload.accessToken);
      }

      if (action.payload.refreshToken) {
        localStorage.setItem("perfume_refresh_token", action.payload.refreshToken);
      }

      if (action.payload.user) {
        localStorage.setItem("perfume_user", JSON.stringify(action.payload.user));
      }
    },
    logout(state) {
      state.accessToken = null;
      state.refreshToken = null;
      state.user = null;
      localStorage.removeItem("perfume_access_token");
      localStorage.removeItem("perfume_refresh_token");
      localStorage.removeItem("perfume_user");
    }
  }
});

export const { setSession, logout } = authSlice.actions;
export default authSlice.reducer;
