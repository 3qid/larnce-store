import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatAED } from "@/lib/currency";
import JoinCompetitionButton from "@/components/competitions/JoinCompetitionButton";
import { Trophy, Users, CalendarClock, Ticket } from "lucide-react";

export const revalidate = 0;

const STATUSES: { value: string; label: string }[] = [
  { value: "OPEN", label: "Open" },
  { value: "LIVE", label: "Live" },
  { value: "FINISHED", label: "Finished" },
];

function statusBadge(status: string) {
  if (status === "OPEN")
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        Open
      </span>
    );
  if (status === "LIVE")
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-3 py-1 text-xs font-semibold text-red-400">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
        Live
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-700/30 px-3 py-1 text-xs font-semibold text-zinc-400">
      Finished
    </span>
  );
}

export default async function CompetitionsPage({
  searchParams,
}: {
  searchParams: Promise<{ game?: string; status?: string }>;
}) {
  const params = await searchParams;
  const activeGame = params.game || "";
  const activeStatus = params.status || "";

  const session = await auth();
  const userId = session?.user?.id;

  const [games, competitions, joined] = await Promise.all([
    prisma.competition.findMany({
      select: { game: true },
      distinct: ["game"],
      orderBy: { game: "asc" },
    }),
    prisma.competition.findMany({
      where: {
        ...(activeGame ? { game: activeGame } : {}),
        ...(activeStatus
          ? { status: activeStatus as "OPEN" | "LIVE" | "FINISHED" }
          : {}),
      },
      orderBy: { startsAt: "asc" },
    }),
    userId
      ? prisma.competitionEntry.findMany({
          where: { userId },
          select: { competitionId: true },
        })
      : Promise.resolve([]),
  ]);

  const joinedSet = new Set(joined.map((entry) => entry.competitionId));

  function chip(href: string, label: string, active: boolean) {
    return (
      <Link
        href={href}
        scroll={false}
        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
          active
            ? "bg-red-600 text-white"
            : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
        }`}
      >
        {label}
      </Link>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 selection:bg-red-600 selection:text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Header */}
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-red-500">
            Tournaments &amp; Leagues
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white sm:text-5xl">
            Available Competitions
          </h1>
          <p className="mt-4 text-base leading-7 text-zinc-400">
            Browse open tournaments across your favorite games — check the
            prize pool, entry fee and start time, then pick your battle.
          </p>
        </div>

        {/* Filters */}
        <div className="mt-8 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Game
            </span>
            {chip(
              activeGame || activeStatus
                ? `/competitions?${new URLSearchParams(
                    activeStatus ? { status: activeStatus } : {}
                  )}`
                : "/competitions",
              "All Games",
              !activeGame
            )}
            {games.map((g) =>
              chip(
                `/competitions?${new URLSearchParams(
                  activeStatus ? { game: g.game, status: activeStatus } : { game: g.game }
                )}`,
                g.game,
                activeGame === g.game
              )
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Status
            </span>
            {chip(
              activeGame
                ? `/competitions?${new URLSearchParams({ game: activeGame })}`
                : "/competitions",
              "All",
              !activeStatus
            )}
            {STATUSES.map((s) =>
              chip(
                `/competitions?${new URLSearchParams(
                  activeGame ? { game: activeGame, status: s.value } : { status: s.value }
                )}`,
                s.label,
                activeStatus === s.value
              )
            )}
          </div>
        </div>

        {/* Cards */}
        {competitions.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
            <Trophy className="mx-auto h-10 w-10 text-zinc-600" />
            <p className="mt-4 text-lg font-semibold text-white">
              No competitions found
            </p>
            <p className="mt-2 text-sm text-zinc-500">
              Try a different game or check back soon.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {competitions.map((comp) => {
              const filled = Math.min(100, Math.round((comp.players / comp.maxPlayers) * 100));
              return (
                <div
                  key={comp.id}
                  className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 transition hover:border-zinc-700"
                >
                  {/* Game + status */}
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-950 ring-1 ring-zinc-800 text-base font-extrabold text-red-500">
                      {comp.game[0]}
                    </span>
                    {statusBadge(comp.status)}
                  </div>

                  {/* Name + format */}
                  <h3 className="mt-4 text-lg font-bold text-white">{comp.name}</h3>
                  <p className="mt-1 text-sm text-zinc-500">{comp.format}</p>

                  {/* Prize + entry */}
                  <div className="mt-5 flex items-end justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                    <div>
                      <p className="flex items-center gap-1.5 text-xs text-zinc-500">
                        <Trophy className="h-3.5 w-3.5 text-red-500" />
                        Prize Pool
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-white">
                        {formatAED(Number(comp.prize))}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="flex items-center justify-end gap-1.5 text-xs text-zinc-500">
                        <Ticket className="h-3.5 w-3.5" />
                        Entry
                      </p>
                      <p className="mt-1 text-base font-bold text-zinc-300">
                        {formatAED(Number(comp.entryFee))}
                      </p>
                    </div>
                  </div>

                  {/* Players progress */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" />
                        {comp.players}/{comp.maxPlayers} players
                      </span>
                      <span>{filled}%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-red-600 transition-all"
                        style={{ width: `${filled}%` }}
                      />
                    </div>
                  </div>

                  {/* Starts */}
                  <p className="mt-5 flex items-center gap-1.5 border-t border-zinc-800 pt-4 text-sm text-zinc-400">
                    <CalendarClock className="h-4 w-4 text-zinc-500" />
                    Starts{" "}
                    {new Date(comp.startsAt).toLocaleString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>

                  <JoinCompetitionButton
                    competitionId={comp.id}
                    status={comp.status}
                    joined={joinedSet.has(comp.id)}
                    isFull={comp.players >= comp.maxPlayers}
                    isLoggedIn={Boolean(userId)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
