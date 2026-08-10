import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import ProductForm from "@/components/admin/ProductForm";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: PageProps) {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") notFound();

  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        price: true,
        stock: true,
        images: true,
        categoryId: true,
        isPublished: true,
      },
    }),
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!product) notFound();

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 selection:bg-red-600 selection:text-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Link href="/admin" className="text-sm text-zinc-400 hover:text-red-500">
          ← Back to Dashboard
        </Link>
        <h1 className="mt-4 text-3xl font-bold text-white">Edit Product</h1>

        <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <ProductForm
            categories={categories}
            mode="edit"
            initial={{
              id: product.id,
              name: product.name,
              slug: product.slug,
              description: product.description,
              price: product.price.toString(),
              stock: product.stock.toString(),
              images: product.images,
              categoryId: product.categoryId,
              isPublished: product.isPublished,
            }}
          />
        </div>
      </div>
    </div>
  );
}
