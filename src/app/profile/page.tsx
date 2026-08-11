import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatAED } from "@/lib/currency";
import { Trophy } from "lucide-react";

export const revalidate = 0;

interface ProfilePageProps {
  searchParams: Promise<{ placed?: string }>;
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const { placed } = await searchParams;
  const session = await auth();

  if (!session?.user?.id) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#09090B] px-4 text-zinc-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">Profile</h1>
          <p className="mt-3 text-sm text-zinc-400">
            Please log in to view your profile.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const [user, orders, competitionEntries] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, name: true, email: true, phone: true },
    }),
    prisma.order.findMany({
      where: { userId: session.user.id },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.competitionEntry.findMany({
      where: { userId: session.user.id },
      include: { competition: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 selection:bg-red-600 selection:text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {placed === "1" && (
          <div className="mb-8 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5 text-center text-sm text-emerald-400">
            Order placed successfully! Thank you for shopping with Larnce.
          </div>
        )}

        {/* User info */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <h1 className="text-2xl font-bold text-white">My Profile</h1>
          <div className="mt-4 space-y-2 text-sm text-zinc-400">
            <p>
              <span className="font-medium text-zinc-300">Name:</span>{" "}
              {user?.name || "—"}
            </p>
            <p>
              <span className="font-medium text-zinc-300">Email:</span>{" "}
              {user?.email || "—"}
            </p>
            <p>
              <span className="font-medium text-zinc-300">Phone:</span>{" "}
              {user?.phone || "—"}
            </p>
          </div>
        </div>

        {/* Order history */}
        <section className="mt-10">
          <h2 className="text-xl font-bold text-white">Order History</h2>

          {orders.length === 0 ? (
            <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-zinc-800 py-16 text-center">
              <p className="text-zinc-400">No orders yet.</p>
              <Link
                href="/products"
                className="mt-4 rounded-xl bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <Suspense>
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                      <div>
                        <p className="text-xs text-zinc-500">
                          Order{" "}
                          <span className="font-mono text-zinc-300">
                            #{order.id.slice(-8)}
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          {new Date(order.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            order.status === "CANCELLED"
                              ? "bg-red-500/15 text-red-400"
                              : order.status === "PENDING"
                              ? "bg-amber-500/15 text-amber-400"
                              : "bg-emerald-500/15 text-emerald-400"
                          }`}
                        >
                          {order.status}
                        </span>
                        <span className="text-lg font-bold text-white">
                          {formatAED(Number(order.totalAmount))}
                        </span>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-zinc-500">
                      <span className="font-medium text-zinc-400">
                        Ship to:{" "}
                      </span>
                      {order.shippingAddress}
                    </p>

                    <ul className="mt-4 space-y-2">
                      {order.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="text-zinc-300">
                            {item.product.name}{" "}
                            <span className="text-zinc-500">× {item.quantity}</span>
                          </span>
                          <span className="text-zinc-400">
                            {formatAED(Number(item.price) * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </Suspense>
            </div>
          )}
        </section>

        {/* My competitions */}
        <section className="mt-10">
          <h2 className="text-xl font-bold text-white">My Competitions</h2>

          {competitionEntries.length === 0 ? (
            <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-zinc-800 py-16 text-center">
              <Trophy className="h-8 w-8 text-zinc-600" />
              <p className="mt-4 text-zinc-400">No competitions joined yet.</p>
              <Link
                href="/competitions"
                className="mt-4 rounded-xl bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Browse Competitions
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {competitionEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5"
                >
                  <div>
                    <p className="font-semibold text-zinc-100">
                      {entry.competition.name}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {entry.competition.game} · {entry.competition.format}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Prize {formatAED(Number(entry.competition.prize))} ·{" "}
                      {new Date(entry.competition.startsAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <Link
                    href="/competitions"
                    className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-300 transition hover:border-white hover:text-white"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
