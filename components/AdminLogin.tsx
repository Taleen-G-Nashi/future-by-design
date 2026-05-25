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
    <main className="min-h-screen bg-[#EAE0D5] px-6 py-32 text-[#3D2B1F]">
      <div className="mx-auto max-w-md rounded-[28px] border border-[#D8C7B5] bg-[#F7F1EA] p-8 shadow-[0_20px_60px_rgba(61,43,31,0.08)]">
        <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#9B7653]">
          Admin Access
        </p>

        <h1 className="font-serif text-4xl">Enter Password</h1>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <input
            type="password"
            placeholder="Admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-[#D8C7B5] bg-[#FBF8F3] px-4 py-4 outline-none focus:border-[#9B7653]"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full border border-[#3D2B1F] bg-[#3D2B1F] px-6 py-4 text-sm font-semibold uppercase tracking-wide text-[#F5EFE8] shadow-md disabled:opacity-70"
          >
            {loading ? "Opening..." : "Open Dashboard"}
          </button>

          {message && <p className="text-sm text-red-700">{message}</p>}
        </form>
      </div>
    </main>
  );
}