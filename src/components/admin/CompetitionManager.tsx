"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Check, X } from "lucide-react";
import { formatAED } from "@/lib/currency";

interface Competition {
  id: string;
  name: string;
  game: string;
  format: string;
  prize: number;
  entryFee: number;
  maxPlayers: number;
  players: number;
  startsAt: string;
  status: string;
}

const STATUSES = ["OPEN", "LIVE", "FINISHED"] as const;

const GAMES = ["8-Ball", "Baloot", "Chess", "Uno", "Carrom", "Ping Pong"];

const FORMATS = ["Knockout", "League", "Round-Robin"];

const inputClass =
  "w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-red-600 focus:ring-1 focus:ring-red-600";

export default function CompetitionManager({
  competitions,
}: {
  competitions: Competition[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    game: GAMES[0],
    format: "Knockout",
    prize: "",
    entryFee: "",
    maxPlayers: "16",
    startsAt: "",
    status: "OPEN",
  });
  const [edit, setEdit] = useState<Competition | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function resetForm() {
    setForm({
      name: "",
      game: GAMES[0],
      format: "Knockout",
      prize: "",
      entryFee: "",
      maxPlayers: "16",
      startsAt: "",
      status: "OPEN",
    });
  }

  function setField(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function createCompetition(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/competitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          prize: Number(form.prize),
          entryFee: Number(form.entryFee),
          maxPlayers: Number(form.maxPlayers),
          startsAt: new Date(form.startsAt).toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create competition.");
        return;
      }
      resetForm();
      router.refresh();
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  }

  async function saveEdit() {
    if (!edit) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/competitions/${edit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(edit),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update competition.");
        return;
      }
      setEdit(null);
      router.refresh();
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  }

  async function deleteCompetition(id: string) {
    if (!confirm("Delete this competition?")) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/competitions/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to delete competition.");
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
    <div className="space-y-8">
      {/* Create form */}
      <form onSubmit={createCompetition} className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">Add Competition</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setField("name", e.target.value)}
            placeholder="Competition name"
            className={inputClass}
          />
          <select
            value={form.game}
            onChange={(e) => setField("game", e.target.value)}
            className={inputClass}
          >
            {GAMES.map((game) => (
              <option key={game} value={game}>
                {game}
              </option>
            ))}
          </select>
          <select
            value={form.format}
            onChange={(e) => setField("format", e.target.value)}
            className={inputClass}
          >
            {FORMATS.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.prize}
            onChange={(e) => setField("prize", e.target.value)}
            placeholder="Prize (AED)"
            className={inputClass}
          />
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.entryFee}
            onChange={(e) => setField("entryFee", e.target.value)}
            placeholder="Entry fee (AED)"
            className={inputClass}
          />
          <input
            type="number"
            min="1"
            value={form.maxPlayers}
            onChange={(e) => setField("maxPlayers", e.target.value)}
            placeholder="Max players"
            className={inputClass}
          />
          <input
            type="datetime-local"
            required
            value={form.startsAt}
            onChange={(e) => setField("startsAt", e.target.value)}
            className={inputClass}
          />
          <select
            value={form.status}
            onChange={(e) => setField("status", e.target.value)}
            className={inputClass}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
          >
            Create
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-red-600/40 bg-red-600/10 p-3 text-center text-sm text-red-400">
          {error}
        </div>
      )}

      {/* List */}
      <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/50">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-800 text-xs uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Game</th>
              <th className="px-6 py-4">Prize</th>
              <th className="px-6 py-4">Entry</th>
              <th className="px-6 py-4">Players</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody>
            {competitions.map((comp) => (
              <tr key={comp.id} className="border-b border-zinc-800/60 last:border-0">
                <td className="px-6 py-4">
                  {edit?.id === comp.id ? (
                    <input
                      type="text"
                      value={edit.name}
                      onChange={(e) => setEdit({ ...edit, name: e.target.value })}
                      className={inputClass}
                    />
                  ) : (
                    <div>
                      <span className="font-medium text-zinc-100">{comp.name}</span>
                      <span className="mt-0.5 block text-xs text-zinc-500">
                        {new Date(comp.startsAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}{" "}
                        · {comp.format}
                      </span>
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 text-zinc-300">
                  {edit?.id === comp.id ? (
                    <select
                      value={edit.game}
                      onChange={(e) => setEdit({ ...edit, game: e.target.value })}
                      className={inputClass}
                    >
                      {GAMES.map((game) => (
                        <option key={game} value={game}>
                          {game}
                        </option>
                      ))}
                    </select>
                  ) : (
                    comp.game
                  )}
                </td>
                <td className="px-6 py-4 text-zinc-200">
                  {edit?.id === comp.id ? (
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={edit.prize}
                      onChange={(e) =>
                        setEdit({ ...edit, prize: Number(e.target.value) })
                      }
                      className={inputClass}
                    />
                  ) : (
                    formatAED(comp.prize)
                  )}
                </td>
                <td className="px-6 py-4 text-zinc-400">
                  {edit?.id === comp.id ? (
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={edit.entryFee}
                      onChange={(e) =>
                        setEdit({ ...edit, entryFee: Number(e.target.value) })
                      }
                      className={inputClass}
                    />
                  ) : (
                    formatAED(comp.entryFee)
                  )}
                </td>
                <td className="px-6 py-4 text-zinc-400">
                  {edit?.id === comp.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        value={edit.players}
                        onChange={(e) =>
                          setEdit({ ...edit, players: Number(e.target.value) })
                        }
                        className={`${inputClass} w-16`}
                      />
                      <span>/</span>
                      <input
                        type="number"
                        min="1"
                        value={edit.maxPlayers}
                        onChange={(e) =>
                          setEdit({ ...edit, maxPlayers: Number(e.target.value) })
                        }
                        className={`${inputClass} w-16`}
                      />
                    </div>
                  ) : (
                    `${comp.players}/${comp.maxPlayers}`
                  )}
                </td>
                <td className="px-6 py-4">
                  {edit?.id === comp.id ? (
                    <select
                      value={edit.status}
                      onChange={(e) => setEdit({ ...edit, status: e.target.value })}
                      className={inputClass}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        comp.status === "OPEN"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : comp.status === "LIVE"
                          ? "bg-red-500/15 text-red-400"
                          : "bg-zinc-700/30 text-zinc-400"
                      }`}
                    >
                      {comp.status}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    {edit?.id === comp.id ? (
                      <>
                        <button
                          type="button"
                          onClick={saveEdit}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEdit(null)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700 text-zinc-400 hover:text-white"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setEdit({ ...comp })}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:text-white"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCompetition(comp.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
