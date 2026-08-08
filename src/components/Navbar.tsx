import Link from "next/link";
import { auth } from "@/auth";
import { logout } from "@/lib/auth";

export default async function Navbar() {
  const session = await auth();
  const user = session?.user;
  const displayName = user?.name || user?.email || "Account";

  return (
    <nav className="border-b border-gray-800 bg-gray-950 px-6 py-4">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-white">
          Larnce
        </Link>

        <div className="flex items-center space-x-4">
          <Link href="/products" className="text-gray-400 hover:text-white">
            Games
          </Link>

          <Link
            href="/competitions"
            className="text-gray-400 hover:text-white"
          >
            Competitions
          </Link>

          {user ? (
            <>
              <Link
                href="/profile"
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                {displayName}
              </Link>

              <form action={logout}>
                <button
                  type="submit"
                  className="rounded-lg border border-gray-700 px-4 py-2 text-sm font-semibold text-gray-300 transition hover:border-white hover:text-white"
                >
                  Logout
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-gray-400 hover:text-white">
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Signup
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
