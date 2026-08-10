"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const EMIRATES = [
  "Abu Dhabi",
  "Dubai",
  "Sharjah",
  "Ajman",
  "Umm Al Quwain",
  "Ras Al Khaimah",
  "Fujairah",
];

export default function CheckoutForm({ total }: { total: number }) {
  const router = useRouter();
  const [emirate, setEmirate] = useState("");
  const [street, setStreet] = useState("");
  const [area, setArea] = useState("");
  const [flatNumber, setFlatNumber] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function buildAddress(): string {
    const parts = [emirate, street];
    if (area.trim()) parts.push(`Area: ${area.trim()}`);
    if (flatNumber.trim()) parts.push(`Flat: ${flatNumber.trim()}`);
    if (roomNumber.trim()) parts.push(`Room: ${roomNumber.trim()}`);
    return parts.join(", ");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shippingAddress: buildAddress() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to place order.");
        return;
      }

      router.push("/profile?placed=1");
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-red-600 focus:ring-1 focus:ring-red-600";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-zinc-300">
          Emirate
        </label>
        <select
          required
          value={emirate}
          onChange={(e) => setEmirate(e.target.value)}
          className={inputClass}
        >
          <option value="" disabled>
            Select your emirate...
          </option>
          {EMIRATES.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300">
          Street
        </label>
        <input
          type="text"
          required
          value={street}
          onChange={(e) => setStreet(e.target.value)}
          placeholder="e.g. Al Karama Street"
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300">
          Area / District{" "}
          <span className="font-normal text-zinc-500">(optional)</span>
        </label>
        <input
          type="text"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder="e.g. Al Barsha"
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-zinc-300">
            Flat Number{" "}
            <span className="font-normal text-zinc-500">(optional)</span>
          </label>
          <input
            type="text"
            value={flatNumber}
            onChange={(e) => setFlatNumber(e.target.value)}
            placeholder="e.g. 402"
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300">
            Room Number{" "}
            <span className="font-normal text-zinc-500">(optional)</span>
          </label>
          <input
            type="text"
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            placeholder="e.g. 2"
            className={inputClass}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-600/40 bg-red-600/10 p-3 text-center text-sm text-red-400">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
      >
        {loading ? "Placing Order..." : `Place Order • $${total.toFixed(2)}`}
      </button>
    </form>
  );
}
