import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CheckCircle2, XCircle } from "lucide-react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function VerifyEmailPage({ searchParams }: PageProps) {
  const { token } = await searchParams;
  let success = false;
  let message = "Invalid or missing verification link.";

  if (token) {
    const record = await prisma.verificationToken.findUnique({ where: { token } });

    if (!record) {
      message = "This verification link is invalid or has already been used.";
    } else if (record.expires < new Date()) {
      message = "This verification link has expired.";
    } else {
      const identifier = record.identifier;

      await prisma.$transaction([
        prisma.user.updateMany({
          where: { email: identifier },
          data: { emailVerified: new Date() },
        }),
        prisma.verificationToken.deleteMany({ where: { identifier } }),
      ]);

      success = true;
      message = "Your email has been verified. You can now log in.";
    }
  }

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#09090B] px-6 text-zinc-100">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center shadow-xl">
        {success ? (
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
        ) : (
          <XCircle className="mx-auto h-12 w-12 text-red-500" />
        )}

        <h1 className="mt-5 text-2xl font-bold text-white">
          {success ? "Email verified" : "Verification failed"}
        </h1>

        <p className="mt-3 text-sm leading-7 text-zinc-400">{message}</p>

        <Link
          href={success ? "/login" : "/signup"}
          className="mt-6 inline-block rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          {success ? "Go to login" : "Try signing up again"}
        </Link>
      </div>
    </main>
  );
}
