"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function JoinCompetitionButton({
  competitionId,
  status,
  joined,
  isFull,
  isLoggedIn,
}: {
  competitionId: string;
  status: string;
  joined: boolean;
  isFull: boolean;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isLoggedIn) {
    return (
      <Link
        href="/login"
        className="mt-5 block w-full rounded-xl bg-red-600 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-red-700"
      >
        Log in to join
      </Link>
    );
  }

  if (status !== "OPEN") {
    return (
      <button
        type="button"
        disabled
        className="mt-5 block w-full rounded-xl border border-zinc-800 px-6 py-3 text-center text-sm font-semibold text-zinc-500"
      >
        {status === "LIVE" ? "Live now — closed" : "Finished"}
      </button>
    );
  }

  if (isFull && !joined) {
    return (
      <button
        type="button"
        disabled
        className="mt-5 block w-full rounded-xl border border-zinc-800 px-6 py-3 text-center text-sm font-semibold text-zinc-500"
      >
        Full
      </button>
    );
  }

  async function toggle() {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/competitions/${competitionId}/join`, {
        method: joined ? "DELETE" : "POST",
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      router.refresh();
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        disabled={loading}
        className={`mt-5 block w-full rounded-xl px-6 py-3 text-center text-sm font-semibold transition disabled:opacity-50 ${
          joined
            ? "border border-zinc-700 text-zinc-200 hover:border-white hover:text-white"
            : "bg-red-600 text-white hover:bg-red-700"
        }`}
      >
        {loading
          ? "Please wait..."
          : joined
          ? "Leave competition"
          : "Join competition"}
      </button>
      {error && (
        <p className="mt-2 text-center text-xs text-red-400">{error}</p>
      )}
    </div>
  );
}
