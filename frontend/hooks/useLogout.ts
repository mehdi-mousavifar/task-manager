// src/lib/useLogout.ts
"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/store/useRedux";
import { logout } from "@/store/features/authSlice";
import { api } from "@/store/apis/api";

export function useLogout() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  return useCallback(async () => {
    try {
      // (optional) if you implement server-side blacklist, call it here first (see backend section)

      // 1) clear tokens in Redux
      dispatch(logout());

      // 2) clear persisted tokens
      try {
        localStorage.removeItem("auth");
      } catch {}

      // 3) reset RTK Query cache (so old data disappears)
      dispatch(api.util.resetApiState());

      // 4) send user to login
      router.replace("/login");
    } catch {
      // even if something fails, force route + cleared state
      router.replace("/login");
    }
  }, [dispatch, router]);
}
