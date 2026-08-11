import Link from "next/link";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function ResetPasswordPage({ searchParams }: PageProps) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#09090B] px-6 text-zinc-100">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center shadow-xl">
          <h1 className="text-2xl font-bold text-white">Invalid Reset Link</h1>
          <p className="mt-3 text-sm text-zinc-400">
            This link is missing the reset token. Please request a new password reset link.
          </p>
          <Link
            href="/forget-password"
            className="mt-6 inline-block rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Request a new link
          </Link>
        </div>
      </main>
    );
  }

  return <ResetPasswordForm token={token} />;
}
