import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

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

    // 7. Return success response to the frontend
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