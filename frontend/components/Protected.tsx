"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/useRedux";
import type { RootState } from "@/store";
import { setCredentials } from "@/store/features/authSlice";

/**
 * Protected
 * - Hydrates tokens from localStorage if Redux is empty
 * - Shows a loader while deciding
 * - Redirects to /login?next=<current-path> after hydration if unauthenticated
 */
export default function Protected({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const access = useAppSelector((s: RootState) => s.auth.accessToken);

  const [hydrated, setHydrated] = useState(false);
  const [checking, setChecking] = useState(true); // controls loader

  // 1) Hydrate from localStorage (only if Redux token missing)
  useEffect(() => {
    (async () => {
      if (!access) {
        try {
          const raw = localStorage.getItem("auth");
          if (raw) {
            const { access: a, refresh: r } = JSON.parse(raw);
            if (a && r) {
              dispatch(setCredentials({ access: a, refresh: r }));
            }
          }
        } catch {
          // ignore JSON / storage errors
        }
      }
      setHydrated(true);
    })();
  }, [access, dispatch]);

  // 2) After hydration, if still no token → redirect (side effect, not during render)
  useEffect(() => {
    if (!hydrated) return;
    if (!access) {
      const next =
        pathname + (searchParams?.toString() ? `?${searchParams}` : "");
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    } else {
      // authenticated → stop showing loader
      setChecking(false);
    }
  }, [hydrated, access, pathname, searchParams, router]);

  // 3) Loader while hydrating or while redirecting unauthenticated users
  if (!hydrated || checking) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <svg
            className="h-5 w-5 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
          </svg>
          <span className="text-sm">Checking authentication…</span>
        </div>
      </div>
    );
  }

  // 4) Authenticated → render children
  return <>{children}</>;
}
