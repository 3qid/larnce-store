import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const STATUSES = ["OPEN", "LIVE", "FINISHED"] as const;

function serialize(comp: {
  id: string;
  name: string;
  game: string;
  format: string;
  prize: unknown;
  entryFee: unknown;
  maxPlayers: number;
  players: number;
  startsAt: Date;
  status: string;
}) {
  return {
    id: comp.id,
    name: comp.name,
    game: comp.game,
    format: comp.format,
    prize: Number(comp.prize),
    entryFee: Number(comp.entryFee),
    maxPlayers: comp.maxPlayers,
    players: comp.players,
    startsAt: comp.startsAt,
    status: comp.status,
  };
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const competitions = await prisma.competition.findMany({
    orderBy: { startsAt: "asc" },
  });

  return NextResponse.json({ success: true, data: competitions.map(serialize) });
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const {
      name,
      game,
      format,
      prize,
      entryFee,
      maxPlayers,
      players,
      startsAt,
      status,
    } = body;

    if (!name || !game || !format || prize == null || entryFee == null || !startsAt) {
      return NextResponse.json(
        { success: false, error: "name, game, format, prize, entryFee and startsAt are required." },
        { status: 400 }
      );
    }

    const competition = await prisma.competition.create({
      data: {
        name: String(name),
        game: String(game),
        format: String(format),
        prize: Number(prize),
        entryFee: Number(entryFee),
        maxPlayers: maxPlayers != null ? Math.max(1, Number(maxPlayers)) : 16,
        players: players != null ? Math.max(0, Number(players)) : 0,
        startsAt: new Date(startsAt),
        status: STATUSES.includes(status) ? status : "OPEN",
      },
    });

    return NextResponse.json({ success: true, data: serialize(competition) }, { status: 201 });
  } catch (err) {
    console.error("❌ [POST /api/admin/competitions]:", err);
    return NextResponse.json({ success: false, error: "Failed to create competition." }, { status: 500 });
  }
}
