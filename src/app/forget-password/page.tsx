"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send reset link.");
        return;
      }

      setSent(true);
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090B] px-6 text-zinc-100">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 shadow-xl">
        <Link
          href="/login"
          className="mb-6 inline-block text-sm text-zinc-400 transition hover:text-white"
        >
          ← Back to login
        </Link>

        <h1 className="mb-2 text-center text-4xl font-bold text-red-600">
          Larnce
        </h1>

        <h2 className="mt-6 text-center text-2xl font-semibold">
          Forgot your password?
        </h2>

        <p className="mb-8 mt-3 text-center leading-7 text-zinc-400">
          Enter the email address connected to your account and we&apos;ll send
          you a link to reset your password.
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-red-600/40 bg-red-600/10 p-3 text-center text-sm text-red-400">
            {error}
          </div>
        )}

        {sent ? (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-5 text-center text-sm text-emerald-400">
            If that account exists, a password reset link has been sent to your
            email. Please check your inbox (and spam folder).
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="identifier"
                className="mb-2 block text-sm font-medium"
              >
                Email address
              </label>
              <input
                id="identifier"
                name="identifier"
                type="email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com"
                autoComplete="username"
                required
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-white outline-none transition placeholder:text-zinc-500 focus:border-red-600"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-red-600 py-3 font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        <p className="mt-8 text-center text-zinc-400">
          Remember your password?{" "}
          <Link href="/login" className="text-red-500 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}
