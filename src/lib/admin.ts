import { auth } from "@/auth";
import { NextResponse } from "next/server";

export interface AdminSession {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    role: string;
  };
}

export async function requireAdmin(): Promise<{
  session: AdminSession;
  error: NextResponse | null;
}> {
  const session = await auth();

  if (!session?.user || (session.user as { role?: string }).role !== "ADMIN") {
    return {
      session: null as unknown as AdminSession,
      error: NextResponse.json(
        { success: false, error: "Forbidden. Admin access only." },
        { status: 403 }
      ),
    };
  }

  return {
    session: session as unknown as AdminSession,
    error: null,
  };
}
