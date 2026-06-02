"use client";

import { useState, type FormEvent } from "react";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const response = await fetch("/api/admin-login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password }),
    });

    setLoading(false);

    if (!response.ok) {
      setMessage("Invalid password.");
      return;
    }

    window.location.href = "/admin";
  }

  return (
    <main className="min-h-screen bg-[#F8F5EF] px-6 py-32 text-[#0B376D]">
      <div className="mx-auto max-w-md rounded-[28px] border border-[#D8C7B5] bg-[#FBF8F2] p-8 shadow-[0_20px_60px_rgba(11,55,109,0.1)]">
        <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#B8860B]">
          Admin Access
        </p>

        <h1 className="font-serif text-4xl">Enter Password</h1>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <input
            type="password"
            placeholder="Admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-[#D8C7B5] bg-[#FBF8F2] px-4 py-4 outline-none focus:border-[#B8860B]"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full border border-[#B8860B] bg-[#B8860B] px-6 py-4 text-sm font-semibold uppercase tracking-wide text-[#FFF9F0] shadow-md transition hover:bg-[#9A6B08] disabled:opacity-70"
          >
            {loading ? "Opening..." : "Open Dashboard"}
          </button>

          {message && <p className="text-sm text-red-700">{message}</p>}
        </form>
      </div>
    </main>
  );
}
