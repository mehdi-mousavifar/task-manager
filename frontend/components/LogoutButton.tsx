// src/components/LogoutButton.tsx
"use client";
import { useLogout } from "@/hooks/useLogout";

export default function LogoutButton({ className }: { className?: string }) {
  const logout = useLogout();
  return (
    <button
      onClick={logout}
      className={className ?? "px-3 py-2 rounded bg-gray-100 hover:bg-gray-200"}
    >
      Log out
    </button>
  );
}
