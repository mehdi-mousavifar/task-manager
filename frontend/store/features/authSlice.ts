"use client";

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  // Optional user object if you store it after /profile
  user?: { username: string; email: string } | null;
};

const initialState: AuthState = {
  accessToken: null,
  refreshToken: null,
  user: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ access: string; refresh: string }>
    ) => {
      state.accessToken = action.payload.access;
      state.refreshToken = action.payload.refresh;
    },
    setUser: (
      state,
      action: PayloadAction<{ username: string; email: string } | null>
    ) => {
      state.user = action.payload;
    },
    logout: (state) => {
      state.accessToken = null;
      state.refreshToken = null;
      state.user = null;
    },
  },
});

export const { setCredentials, setUser, logout } = authSlice.actions;
export default authSlice.reducer;

// Selectors
export const selectAccessToken = (s: { auth: AuthState }) => s.auth.accessToken;
export const selectRefreshToken = (s: { auth: AuthState }) =>
  s.auth.refreshToken;
export const selectIsAuthenticated = (s: { auth: AuthState }) =>
  !!s.auth.accessToken;
export const selectUser = (s: { auth: AuthState }) => s.auth.user;
