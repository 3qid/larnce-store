import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatAED } from "@/lib/currency";

export const revalidate = 0;

export default async function AdminDashboardPage() {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") notFound();

  const [products, categories, orders, competitions] = await Promise.all([
    prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.order.count(),
    prisma.competition.count(),
  ]);

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 selection:bg-red-600 selection:text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <div className="flex gap-3">
            <Link
              href="/admin/products/new"
              className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              + New Product
            </Link>
            <Link
              href="/admin/categories"
              className="rounded-xl border border-zinc-700 px-5 py-2.5 text-sm font-semibold text-zinc-300 transition hover:border-white hover:text-white"
            >
              Categories
            </Link>
            <Link
              href="/admin/competitions"
              className="rounded-xl border border-zinc-700 px-5 py-2.5 text-sm font-semibold text-zinc-300 transition hover:border-white hover:text-white"
            >
              Competitions
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <p className="text-sm text-zinc-400">Products</p>
            <p className="mt-1 text-3xl font-bold text-white">{products.length}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <p className="text-sm text-zinc-400">Categories</p>
            <p className="mt-1 text-3xl font-bold text-white">{categories.length}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <p className="text-sm text-zinc-400">Orders</p>
            <p className="mt-1 text-3xl font-bold text-white">{orders}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <p className="text-sm text-zinc-400">Competitions</p>
            <p className="mt-1 text-3xl font-bold text-white">{competitions}</p>
          </div>
        </div>

        {/* Products table */}
        <div className="mt-10 overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/50">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-800 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b border-zinc-800/60 last:border-0">
                  <td className="px-6 py-4 font-medium text-zinc-100">
                    {product.name}
                  </td>
                  <td className="px-6 py-4 text-zinc-400">
                    {product.category.name}
                  </td>
                  <td className="px-6 py-4 text-zinc-200">
                    {formatAED(Number(product.price))}
                  </td>
                  <td className="px-6 py-4 text-zinc-400">{product.stock}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        product.isPublished
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-zinc-700/30 text-zinc-400"
                      }`}
                    >
                      {product.isPublished ? "Published" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="text-red-500 hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
