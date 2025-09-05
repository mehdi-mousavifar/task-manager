"use client";

import { useProfileQuery } from "@/store/apis/api";
import { useAppDispatch } from "@/store/useRedux";
import { logout } from "@/store/features/authSlice";
import Protected from "@/components/Protected";

export default function ProfilePage() {
  const { data, isLoading, error } = useProfileQuery();
  const dispatch = useAppDispatch();

  return (
    <Protected>
      <div className="w-full max-w-md bg-white shadow rounded-2xl p-6">
        <h1 className="text-2xl font-semibold mb-4">Profile</h1>
        {isLoading && <p>Loading...</p>}
        {error && <p className="text-red-600">Failed to load profile.</p>}
        {data && (
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Username:</span>
              <span>{data.username}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Email:</span>
              <span>{data.email}</span>
            </div>
          </div>
        )}
        <button
          onClick={() => dispatch(logout())}
          className="mt-6 w-full rounded-xl py-2 border"
        >
          Log out
        </button>
      </div>
    </Protected>
  );
}
