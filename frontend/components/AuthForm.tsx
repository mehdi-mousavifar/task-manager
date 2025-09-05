"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLoginMutation, useRegisterMutation } from "@/store/apis/api";
import { useAppDispatch } from "@/store/useRedux";
import { setCredentials } from "@/store/features/authSlice";

export default function AuthForm() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [login, { isLoading: loggingIn }] = useLoginMutation();
  const [register, { isLoading: registering }] = useRegisterMutation();
  const dispatch = useAppDispatch();
  const router = useRouter();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (mode === "login") {
        const res = await login({ username, password }).unwrap();
        dispatch(setCredentials({ access: res.access, refresh: res.refresh }));
        router.push("/profile");
      } else {
        await register({ username, email, password }).unwrap();
        const res = await login({ username, password }).unwrap();
        dispatch(setCredentials({ access: res.access, refresh: res.refresh }));
        router.push("/profile");
      }
    } catch (err: any) {
      setError(err?.data ? JSON.stringify(err.data) : "Something went wrong");
    }
  };

  return (
    <div className="w-full max-w-md bg-white shadow rounded-2xl p-6">
      <h1 className="text-2xl font-semibold mb-1">
        {mode === "login" ? "Welcome back" : "Create an account"}
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        {mode === "login"
          ? "Log in to continue."
          : "Register and you'll be logged in automatically."}
      </p>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring"
            placeholder="johndoe"
            required
          />
        </div>

        {mode === "register" && (
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring"
              placeholder="john@example.com"
              required
            />
          </div>
        )}

        <div>
          <label className="block text-sm mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring"
            placeholder="••••••••"
            required
          />
        </div>

        {error && <div className="text-sm text-red-600">{error}</div>}

        <button
          type="submit"
          disabled={loggingIn || registering}
          className="w-full rounded-xl py-2 bg-black text-white disabled:opacity-50"
        >
          {mode === "login"
            ? loggingIn
              ? "Logging in..."
              : "Log in"
            : registering
            ? "Registering..."
            : "Register"}
        </button>
      </form>

      <div className="text-sm text-gray-600 mt-4 text-center">
        {mode === "login" ? (
          <span>
            No account?{" "}
            <button className="underline" onClick={() => setMode("register")}>
              Register
            </button>
          </span>
        ) : (
          <span>
            Already have an account?{" "}
            <button className="underline" onClick={() => setMode("login")}>
              Log in
            </button>
          </span>
        )}
      </div>
    </div>
  );
}
