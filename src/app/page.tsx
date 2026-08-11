import Link from "next/link";
import { getProducts } from "@/lib/products";
import { prisma } from "@/lib/prisma";
import ProductGrid from "@/components/products/ProductGrid";
import {
  Truck,
  ShieldCheck,
  BadgeCheck,
  CreditCard,
  ArrowRight,
  Trophy,
  MapPin,
  Package,
} from "lucide-react";

export const revalidate = 0;

export default async function HomePage() {
  const [featured, categories, userCount] = await Promise.all([
    getProducts({ pageSize: 8 }),
    prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.user.count(),
  ]);

  const features = [
    {
      icon: Truck,
      title: "Fast UAE Delivery",
      text: "Free delivery across all 7 emirates on orders over AED 100.",
    },
    {
      icon: BadgeCheck,
      title: "Authentic Products",
      text: "100% original games and accessories from trusted brands.",
    },
    {
      icon: CreditCard,
      title: "Secure Checkout",
      text: "Safe and easy payments with full order protection.",
    },
    {
      icon: ShieldCheck,
      title: "Easy Returns",
      text: "Hassle-free returns within 14 days of delivery.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 selection:bg-red-600 selection:text-white">
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-red-600/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 translate-x-1/3 rounded-full bg-red-900/20 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.3em] text-red-500">
            <Trophy className="h-3.5 w-3.5" />
            Larnce Store
          </p>

          <h1 className="mx-auto max-w-4xl text-4xl font-bold leading-tight text-white sm:text-6xl">
            Everything You Need to
            <span className="text-red-600"> Play, Compete &amp; Win</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
            From classic card games to full-size game tables — discover
            handpicked games, compete with friends, and level up your collection
            with fast delivery across the UAE.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/products"
              className="flex items-center gap-2 rounded-xl bg-red-600 px-8 py-3.5 text-base font-semibold text-white transition hover:bg-red-700"
            >
              Browse Products
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/signup"
              className="rounded-xl border border-zinc-700 px-8 py-3.5 text-base font-semibold text-zinc-200 transition hover:border-white hover:bg-white hover:text-black"
            >
              Create Account
            </Link>
          </div>

          {/* Hero stats */}
          <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
              <p className="text-2xl font-bold text-white">
                {featured.totalCount}
              </p>
              <p className="mt-1 text-xs text-zinc-500">Products</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
              <p className="text-2xl font-bold text-white">7</p>
              <p className="mt-1 text-xs text-zinc-500">Emirates Covered</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
              <p className="text-2xl font-bold text-white">
                {categories.length}
              </p>
              <p className="mt-1 text-xs text-zinc-500">Categories</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
              <p className="text-2xl font-bold text-white">{userCount}</p>
              <p className="mt-1 text-xs text-zinc-500">Happy Players</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FEATURES ============ */}
      <section className="border-t border-zinc-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 transition hover:border-zinc-700"
              >
                <feature.icon className="h-6 w-6 text-red-500" />
                <h3 className="mt-4 text-base font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  {feature.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CATEGORIES ============ */}
      <section className="border-t border-zinc-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-red-500">
                Shop by Category
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Find Your Game
              </h2>
            </div>
            <Link
              href="/products"
              className="hidden text-sm text-red-500 hover:underline sm:block"
            >
              View all →
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="group rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 transition hover:border-red-600"
              >
                <Package className="h-7 w-7 text-red-500 transition group-hover:scale-110" />
                <h3 className="mt-4 text-lg font-bold text-white">
                  {category.name}
                </h3>
                <p className="mt-1 text-sm text-zinc-500">
                  {category._count.products} product
                  {category._count.products === 1 ? "" : "s"}
                </p>
                <p className="mt-4 text-sm font-medium text-red-500">
                  Shop now →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FEATURED PRODUCTS ============ */}
      <section className="border-t border-zinc-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-red-500">
                Featured
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Latest Arrivals
              </h2>
            </div>
            <Link
              href="/products"
              className="hidden text-sm text-red-500 hover:underline sm:block"
            >
              View all →
            </Link>
          </div>

          <div className="mt-8">
            <ProductGrid products={featured.products} />
          </div>
        </div>
      </section>

      {/* ============ UAE BANNER ============ */}
      <section className="border-t border-zinc-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col items-center gap-8 rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-10 text-center sm:p-14">
            <span className="flex items-center gap-2 rounded-full border border-red-600/40 bg-red-600/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-red-400">
              <MapPin className="h-3.5 w-3.5" />
              Delivering Across the UAE
            </span>
            <h2 className="max-w-2xl text-2xl font-bold text-white sm:text-4xl">
              From Abu Dhabi to Fujairah — Your Games, Delivered
            </h2>
            <p className="max-w-xl text-sm leading-7 text-zinc-400">
              Abu Dhabi, Dubai, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah
              and Fujairah. Fast and reliable delivery to your doorstep.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-8 py-3.5 text-base font-semibold text-white transition hover:bg-red-700"
            >
              Start Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
