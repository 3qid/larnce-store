import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mail";
import { generateToken, appUrl, nowPlusHours } from "@/lib/tokens";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const identifier = (body?.identifier as string)?.trim();

    if (!identifier) {
      return NextResponse.json({ success: false, error: "Email or phone number is required." }, { status: 400 });
    }

    const isEmail = identifier.includes("@");
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          isEmail ? { email: identifier.toLowerCase() } : {},
          !isEmail ? { phone: identifier } : {},
        ],
      },
    });

    // Always return success — never reveal whether an account exists.
    if (user?.email) {
      const token = generateToken();

      await prisma.$transaction([
        prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
        prisma.passwordResetToken.create({
          data: {
            userId: user.id,
            token,
            expiresAt: nowPlusHours(1),
          },
        }),
      ]);

      const resetUrl = `${appUrl()}/reset-password?token=${token}`;

      await sendMail({
        to: user.email,
        subject: "Reset your Larnce Store password",
        html: `
          <h2>Hello ${user.name || "there"},</h2>
          <p>We received a request to reset your Larnce Store password.</p>
          <p>
            <a href="${resetUrl}" style="background:#dc2626;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;">
              Reset Password
            </a>
          </p>
          <p>This link is valid for 1 hour. If you didn't request this, you can safely ignore this email.</p>
        `,
      });
    }

    return NextResponse.json({
      success: true,
      message: "If that account exists, a password reset link has been sent.",
    });
  } catch (error) {
    console.error("❌ [POST /api/forgot-password]:", error);
    return NextResponse.json({ success: false, error: "Failed to send reset email." }, { status: 500 });
  }
}
