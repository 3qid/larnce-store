import Link from "next/link";

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
  categoryId: string;
}

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function ProductCard({ product }: { product: Product }) {
  const image = product.images[0];

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/50 transition hover:border-zinc-700 hover:bg-zinc-900"
    >
      <div className="relative aspect-square overflow-hidden bg-zinc-800/60">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-zinc-600">
            No image
          </div>
        )}

        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
            product.stock > 0
              ? "bg-emerald-500/15 text-emerald-400"
              : "bg-red-500/15 text-red-400"
          }`}
        >
          {product.stock > 0 ? "In Stock" : "Out of Stock"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-sm font-semibold text-zinc-100">
          {product.name}
        </h3>

        <p className="mt-2 line-clamp-2 text-xs leading-5 text-zinc-500">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-4">
          <span className="text-lg font-bold text-white">
            {priceFormatter.format(product.price)}
          </span>
          <span
            className={`text-xs font-medium ${
              product.stock > 0 ? "text-zinc-400" : "text-red-500"
            }`}
          >
            {product.stock > 0 ? `${product.stock} left` : "Sold out"}
          </span>
        </div>
      </div>
    </Link>
  );
}
