import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import Hero from "@/components/products/Hero";
import SearchBar from "@/components/products/SearchBar";
import Filters from "@/components/products/Filters";
import ProductGrid from "@/components/products/ProductGrid";
import Pagination from "@/components/products/Pagination";
import { ProductGridSkeleton } from "@/components/products/ProductSkeleton";

export const revalidate = 0;

interface PageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    inStock?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;

  const query = resolvedParams.q || "";
  const categorySlug = resolvedParams.category || "";
  const minPrice = resolvedParams.minPrice ? parseFloat(resolvedParams.minPrice) : undefined;
  const maxPrice = resolvedParams.maxPrice ? parseFloat(resolvedParams.maxPrice) : undefined;
  const inStock = resolvedParams.inStock === "true";
  const sort = resolvedParams.sort || "newest";
  const page = parseInt(resolvedParams.page || "1", 10);
  const pageSize = 12;

  // Build Prisma Where Clause dynamically
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = {
    isPublished: true,
  };

  if (query) {
    where.OR = [
      { name: { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
    ];
  }

  if (categorySlug) {
    where.category = {
      slug: categorySlug,
    };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined && !isNaN(minPrice)) where.price.gte = minPrice;
    if (maxPrice !== undefined && !isNaN(maxPrice)) where.price.lte = maxPrice;
  }

  if (inStock) {
    where.stock = { gt: 0 };
  }

  // Build Prisma OrderBy Clause dynamically
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let orderBy: any = { createdAt: "desc" };
  if (sort === "price_asc") {
    orderBy = { price: "asc" };
  } else if (sort === "price_desc") {
    orderBy = { price: "desc" };
  }

  const [productsRaw, totalCount, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({
      select: { id: true, name: true, slug: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const totalPages = Math.ceil(totalCount / pageSize);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const products = productsRaw.map((p: any) => ({    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: Number(p.price),
    stock: p.stock,
    images: p.images,
    categoryId: p.categoryId,
  }));

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 selection:bg-red-600 selection:text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Top Hero Section */}
        <Hero />

        {/* Search Header */}
        <div className="mb-8">
          <SearchBar />
        </div>

        {/* Main Content Layout */}
        <div className="flex flex-col lg:flex-row gap-8" id="products-grid">
          {/* Sidebar Filters */}
          <Filters categories={categories} />

          {/* Product Grid Container */}
          <main className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-800">
              <span className="text-sm font-medium text-zinc-400">
                Showing <strong className="text-white">{products.length}</strong> of{" "}
                <strong className="text-white">{totalCount}</strong> items
              </span>
            </div>

            <Suspense fallback={<ProductGridSkeleton count={pageSize} />}>
              <ProductGrid products={products} />
            </Suspense>

            {/* Pagination Controls */}
            <Pagination currentPage={page} totalPages={totalPages} />
          </main>
        </div>
      </div>
    </div>
  );
}