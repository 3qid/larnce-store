import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import CategoryManager from "@/components/admin/CategoryManager";

export const revalidate = 0;

export default async function AdminCategoriesPage() {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") notFound();

  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });

  const data = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    productCount: c._count.products,
  }));

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 selection:bg-red-600 selection:text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Link href="/admin" className="text-sm text-zinc-400 hover:text-red-500">
          ← Back to Dashboard
        </Link>
        <h1 className="mt-4 text-3xl font-bold text-white">Categories</h1>

        <div className="mt-8">
          <CategoryManager categories={data} />
        </div>
      </div>
    </div>
  );
}
