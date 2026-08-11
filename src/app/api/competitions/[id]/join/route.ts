import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: NextRequest, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Please log in to join a competition." }, { status: 401 });
  }

  const { id } = await params;
  const userId = session.user.id;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const competition = await tx.competition.findUnique({ where: { id } });

      if (!competition) {
        throw new Error("NOT_FOUND");
      }

      if (competition.status !== "OPEN") {
        throw new Error("NOT_OPEN");
      }

      if (competition.players >= competition.maxPlayers) {
        throw new Error("FULL");
      }

      const existing = await tx.competitionEntry.findUnique({
        where: { competitionId_userId: { competitionId: id, userId } },
      });

      if (existing) {
        throw new Error("ALREADY_JOINED");
      }

      await tx.competitionEntry.create({
        data: { competitionId: id, userId },
      });

      const updated = await tx.competition.update({
        where: { id },
        data: { players: { increment: 1 } },
      });

      return updated;
    });

    return NextResponse.json({
      success: true,
      message: "Joined successfully!",
      data: { players: result.players },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? ({
            NOT_FOUND: "Competition not found.",
            NOT_OPEN: "This competition is no longer open for registration.",
            FULL: "Sorry, this competition is already full.",
            ALREADY_JOINED: "You have already joined this competition.",
          }[error.message] || "Failed to join competition.")
        : "Failed to join competition.";

    const status = error instanceof Error && error.message === "NOT_FOUND" ? 404 : 400;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  const userId = session.user.id;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const competition = await tx.competition.findUnique({ where: { id } });

      if (!competition) {
        throw new Error("NOT_FOUND");
      }

      if (competition.status !== "OPEN") {
        throw new Error("NOT_OPEN");
      }

      const existing = await tx.competitionEntry.findUnique({
        where: { competitionId_userId: { competitionId: id, userId } },
      });

      if (!existing) {
        throw new Error("NOT_JOINED");
      }

      await tx.competitionEntry.delete({
        where: { competitionId_userId: { competitionId: id, userId } },
      });

      const updated = await tx.competition.update({
        where: { id },
        data: { players: { decrement: 1 } },
      });

      return updated;
    });

    return NextResponse.json({
      success: true,
      message: "Left the competition.",
      data: { players: result.players },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? ({
            NOT_FOUND: "Competition not found.",
            NOT_OPEN: "You can no longer leave this competition.",
            NOT_JOINED: "You haven't joined this competition.",
          }[error.message] || "Failed to leave competition.")
        : "Failed to leave competition.";

    const status = error instanceof Error && error.message === "NOT_FOUND" ? 404 : 400;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
