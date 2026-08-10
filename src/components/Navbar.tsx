import Link from "next/link";
import Image from "next/image";
import { auth } from "@/auth";
import { logout } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ShoppingCart } from "lucide-react";

export default async function Navbar() {
  const session = await auth();
  const user = session?.user;
  const displayName = user?.name || user?.email || "Account";
  const isAdmin = (user as { role?: string })?.role === "ADMIN";

  let cartCount = 0;
  if (user?.id) {
    const cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      select: { items: { select: { quantity: true } } },
    });
    cartCount = (cart?.items || []).reduce((sum, item) => sum + item.quantity, 0);
  }

  return (
    <nav className="border-b border-gray-800 bg-gray-950 px-6 py-4">
      <div className="flex items-center justify-between">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-zinc-900 ring-1 ring-zinc-700/60 transition group-hover:ring-red-600/60">
            <Image
              src="/larnce-icon.svg"
              alt="Larnce logo"
              width={40}
              height={40}
              unoptimized
              className="h-full w-full"
            />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-xl font-extrabold tracking-tight text-white">
              Larnce
            </span>
            <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.4em] text-red-500">
              Store
            </span>
          </span>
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
              {isAdmin && (
                <Link
                  href="/admin"
                  className="rounded-lg border border-red-600/50 px-4 py-2 text-sm font-semibold text-red-500 transition hover:bg-red-600/10"
                >
                  Admin
                </Link>
              )}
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

          <Link
            href="/cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-900 hover:text-white"
            aria-label="Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}
