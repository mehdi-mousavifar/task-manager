"use client";

import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/store/features/authSlice";
import { api } from "@/store/apis/api";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefault) => getDefault().concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
