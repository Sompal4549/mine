"use client";

import React, { useEffect, useState } from "react";
import { Lock, Loader2, AlertCircle } from "lucide-react";

export default function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const [checked, setChecked] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => setAuthed(Boolean(d.authenticated)))
      .catch(() => setAuthed(false))
      .finally(() => setChecked(true));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid admin token.");
      setAuthed(true);
      setToken("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  };

  if (!checked) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#fbf6ee] text-sm text-[#7a5b4e]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Checking admin session...
      </div>
    );
  }

  if (!authed) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#fbf6ee] px-4 py-12">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-2xl border-2 border-[#C6A15B] bg-white p-8 shadow-lg"
        >
          <Lock className="mx-auto h-10 w-10 text-[#590f1e]" />
          <h1 className="mt-3 text-center font-serif text-3xl font-semibold text-[#590f1e]">Admin Sign In</h1>
          <p className="mt-1 text-center text-xs text-[#6e5245]">Enter your `ADMIN_API_TOKEN` to access store operations.</p>
          <label className="mt-5 block text-xs font-semibold text-[#590f1e]">
            Admin Token
            <input
              type="password"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste token"
              className="mt-1 h-11 w-full rounded border border-[#decbb0] bg-[#fdfbf8] px-3 text-sm focus:border-[#590f1e] focus:outline-none"
            />
          </label>
          {error && (
            <p className="mt-3 flex items-center gap-1.5 rounded bg-red-50 px-3 py-2 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#650D1B] text-sm font-semibold text-white hover:bg-[#4b0914] disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Sign In
          </button>
        </form>
      </main>
    );
  }

  return <>{children}</>;
}
