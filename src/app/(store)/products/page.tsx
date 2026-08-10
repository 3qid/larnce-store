import { Suspense } from "react";
import Hero from "@/components/products/Hero";
import SearchBar from "@/components/products/SearchBar";
import Filters from "@/components/products/Filters";
import ProductGrid from "@/components/products/ProductGrid";
import Pagination from "@/components/products/Pagination";
import { ProductGridSkeleton } from "@/components/products/ProductSkeleton";
import { getProducts } from "@/lib/products";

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

  const pageSize = 12;
  const result = await getProducts({
    q: resolvedParams.q || undefined,
    category: resolvedParams.category || undefined,
    minPrice: resolvedParams.minPrice
      ? parseFloat(resolvedParams.minPrice)
      : undefined,
    maxPrice: resolvedParams.maxPrice
      ? parseFloat(resolvedParams.maxPrice)
      : undefined,
    inStock: resolvedParams.inStock === "true",
    sort: resolvedParams.sort || undefined,
    page: parseInt(resolvedParams.page || "1", 10) || 1,
    pageSize,
  });

  const { products, totalCount, totalPages, page, categories } = result;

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
