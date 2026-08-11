import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const token = (body?.token as string)?.trim();
    const password = body?.password as string | undefined;

    if (!token) {
      return NextResponse.json({ success: false, error: "Invalid reset link." }, { status: 400 });
    }

    if (!password || password.length < 8) {
      return NextResponse.json({ success: false, error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const record = await prisma.passwordResetToken.findUnique({ where: { token } });

    if (!record || record.usedAt) {
      return NextResponse.json({ success: false, error: "This reset link is invalid or has already been used." }, { status: 400 });
    }

    if (record.expiresAt < new Date()) {
      return NextResponse.json({ success: false, error: "This reset link has expired." }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { password: hashedPassword },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return NextResponse.json({ success: true, message: "Password updated. You can now log in." });
  } catch (error) {
    console.error("❌ [POST /api/reset-password]:", error);
    return NextResponse.json({ success: false, error: "Failed to reset password." }, { status: 500 });
  }
}
