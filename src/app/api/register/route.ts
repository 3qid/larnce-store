import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { sendMail } from "@/lib/mail";
import { generateToken, appUrl, nowPlusHours } from "@/lib/tokens";

export async function POST(req: NextRequest) {
  try {
    // 1. Receive and log the user input from the Frontend
    const body = await req.json();
    const { name, identifier, password } = body;

    console.log("📥 [Backend Received Input]:", { name, identifier });

    // 2. Validate input fields
    if (!name || !identifier || !password) {
      return NextResponse.json(
        { success: false, error: "All fields are required." },
        { status: 400 }
      );
    }

    // 3. Check if input is an email or a phone number
    const isEmail = identifier.includes("@");
    const email_info = isEmail ? identifier.toLowerCase() : null;
    const phone_info = !isEmail ? identifier : null;

    // 4. Check if the user already exists in the database
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          email_info ? { email: email_info } : {},
          phone_info ? { accounts: { some: { phone_info } } } : {},
        ],
      },
    });

    if (existingUser) {
      console.warn("⚠️ [User Already Exists]:", identifier);
      return NextResponse.json(
        { success: false, error: "User already exists with this email or phone number." },
        { status: 400 }
      );
    }

    // 5. Hash the password for security
    const hashedPassword = await bcrypt.hash(password, 10);

    // 6. Create the User in the PostgreSQL Database via Prisma
    const newUser = await prisma.user.create({
      data: {
        name,
        email: email_info,
        password: hashedPassword,
        // Save phone information under Account if provided
        accounts: phone_info
          ? {
              create: {
                type: "credentials",
                provider: "phone",
                providerAccountId: phone_info,
                phone_info: phone_info,
              },
            }
          : undefined,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    console.log("✅ [User Successfully Inserted into DB]:", newUser);

    // 7. Send email verification link if the user registered with an email
    if (email_info) {
      const verifyToken = generateToken();

      await prisma.$transaction([
        prisma.verificationToken.deleteMany({ where: { identifier: email_info } }),
        prisma.verificationToken.create({
          data: {
            identifier: email_info,
            token: verifyToken,
            expires: nowPlusHours(24),
          },
        }),
      ]);

      const verifyUrl = `${appUrl()}/verify-email?token=${verifyToken}`;

      await sendMail({
        to: email_info,
        subject: "Verify your Larnce Store email",
        html: `
          <h2>Welcome to Larnce Store, ${name}!</h2>
          <p>Please confirm your email address to finish setting up your account.</p>
          <p>
            <a href="${verifyUrl}" style="background:#dc2626;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;">
              Verify Email
            </a>
          </p>
          <p>This link is valid for 24 hours.</p>
        `,
      });
    }

    // 8. Return success response to the frontend
    return NextResponse.json(
      { success: true, message: "User registered successfully!", data: newUser },
      { status: 201 }
    );
  } catch (error) {
    console.error("❌ [Backend Registration Error]:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error during registration." },
      { status: 500 }
    );
  }
}