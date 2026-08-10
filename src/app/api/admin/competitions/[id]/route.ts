import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const STATUSES = ["OPEN", "LIVE", "FINISHED"] as const;

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.competition.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Competition not found." }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = String(body.name);
    if (body.game !== undefined) data.game = String(body.game);
    if (body.format !== undefined) data.format = String(body.format);
    if (body.prize !== undefined) data.prize = Number(body.prize);
    if (body.entryFee !== undefined) data.entryFee = Number(body.entryFee);
    if (body.maxPlayers !== undefined) data.maxPlayers = Math.max(1, Number(body.maxPlayers));
    if (body.players !== undefined) data.players = Math.max(0, Number(body.players));
    if (body.startsAt !== undefined) data.startsAt = new Date(body.startsAt);
    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status)) {
        return NextResponse.json({ success: false, error: "Invalid status." }, { status: 400 });
      }
      data.status = body.status;
    }

    const updated = await prisma.competition.update({ where: { id }, data });

    return NextResponse.json({
      success: true,
      data: {
        id: updated.id,
        name: updated.name,
        game: updated.game,
        format: updated.format,
        prize: Number(updated.prize),
        entryFee: Number(updated.entryFee),
        maxPlayers: updated.maxPlayers,
        players: updated.players,
        startsAt: updated.startsAt,
        status: updated.status,
      },
    });
  } catch (err) {
    console.error("❌ [PATCH /api/admin/competitions/[id]]:", err);
    return NextResponse.json({ success: false, error: "Failed to update competition." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await params;
    await prisma.competition.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("❌ [DELETE /api/admin/competitions/[id]]:", err);
    return NextResponse.json({ success: false, error: "Failed to delete competition." }, { status: 500 });
  }
}
