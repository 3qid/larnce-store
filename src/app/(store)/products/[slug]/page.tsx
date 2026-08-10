import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Package, Truck } from "lucide-react";
import { getProductBySlug } from "@/lib/products";
import ProductGrid from "@/components/products/ProductGrid";
import AddToCartButton from "@/components/products/AddToCartButton";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
}

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);

  if (!data) notFound();

  const { product, related } = data;
  const image = product.images[0];

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 selection:bg-red-600 selection:text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-1 text-sm text-zinc-500">
          <Link href="/products" className="hover:text-red-500">
            Products
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate text-zinc-300">{product.name}</span>
        </nav>

        {/* Product Main */}
        <div className="grid gap-10 lg:grid-cols-2">
          {/* Image */}
          <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/50">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex aspect-square w-full items-center justify-center text-zinc-600">
                No image
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <Link
                href={`/products?category=${product.category.slug}`}
                className="rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-zinc-400 transition hover:text-red-500"
              >
                {product.category.name}
              </Link>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  product.stock > 0
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-red-500/15 text-red-400"
                }`}
              >
                {product.stock > 0 ? "In Stock" : "Out of Stock"}
              </span>
            </div>

            <h1 className="text-3xl font-bold text-white sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-4 text-3xl font-bold text-red-600">
              {priceFormatter.format(product.price)}
            </p>

            <p className="mt-6 whitespace-pre-line text-sm leading-7 text-zinc-400">
              {product.description}
            </p>

            <div className="mt-8 space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 text-sm">
              <div className="flex items-center gap-3 text-zinc-300">
                <Truck className="h-4 w-4 text-red-500" />
                Fast delivery across the country
              </div>
              <div className="flex items-center gap-3 text-zinc-300">
                <Package className="h-4 w-4 text-red-500" />
                {product.stock > 0
                  ? `${product.stock} units available`
                  : "Currently sold out"}
              </div>
            </div>

            <div className="mt-6">
              <AddToCartButton productId={product.id} stock={product.stock} />
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 text-2xl font-bold text-white">
              You Might Also Like
            </h2>
            <ProductGrid products={related} />
          </section>
        )}
      </div>
    </div>
  );
}
