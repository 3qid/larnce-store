import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import CompetitionManager from "@/components/admin/CompetitionManager";

export const revalidate = 0;

export default async function AdminCompetitionsPage() {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") notFound();

  const competitions = await prisma.competition.findMany({
    orderBy: { startsAt: "asc" },
  });

  const data = competitions.map((comp) => ({
    id: comp.id,
    name: comp.name,
    game: comp.game,
    format: comp.format,
    prize: Number(comp.prize),
    entryFee: Number(comp.entryFee),
    maxPlayers: comp.maxPlayers,
    players: comp.players,
    startsAt: comp.startsAt.toISOString(),
    status: comp.status,
  }));

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 selection:bg-red-600 selection:text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Link href="/admin" className="text-sm text-zinc-400 hover:text-red-500">
          ← Back to Dashboard
        </Link>
        <h1 className="mt-4 text-3xl font-bold text-white">Competitions</h1>

        <div className="mt-8">
          <CompetitionManager competitions={data} />
        </div>
      </div>
    </div>
  );
}
