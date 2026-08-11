"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2, Truck, BadgeCheck } from "lucide-react";
import { formatAED } from "@/lib/currency";

interface CartItem {
  id: string;
  quantity: number;
  category: string;
  arrivalDate: string;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    stock: number;
    images: string[];
  };
}

export default function CartItems({ items }: { items: CartItem[] }) {
  const router = useRouter();

  async function changeQuantity(productId: string, quantity: number) {
    await fetch(`/api/cart/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    router.refresh();
  }

  async function removeItem(productId: string) {
    await fetch(`/api/cart/${productId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex flex-col gap-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-4 sm:flex-row sm:items-start"
        >
          {/* Image */}
          <Link
            href={`/products/${item.product.slug}`}
            className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-zinc-800/60"
          >
            {item.product.images[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.product.images[0]}
                alt={item.product.name}
                className="h-full w-full object-cover"
              />
            ) : null}
          </Link>

          {/* Details */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <Link
                  href={`/products/${item.product.slug}`}
                  className="line-clamp-2 text-sm font-semibold text-zinc-100 hover:text-red-500"
                >
                  {item.product.name}
                </Link>
                <p className="mt-1 text-xs text-zinc-500">{item.category}</p>
                <p className="mt-2 text-xs text-zinc-400">
                  Unit price:{" "}
                  <span className="font-semibold text-zinc-200">
                    {formatAED(item.product.price)}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => removeItem(item.product.id)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:text-red-500"
                aria-label="Remove item"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {/* Availability + delivery */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400">
                <BadgeCheck className="h-3.5 w-3.5" />
                In Stock
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                <Truck className="h-3.5 w-3.5 text-red-500" />
                Arrives by{" "}
                <span className="font-semibold text-zinc-200">
                  {item.arrivalDate}
                </span>
              </span>
            </div>

            {/* Quantity + item total */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => changeQuantity(item.product.id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700 text-zinc-300 transition hover:border-red-600 hover:text-red-500 disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-semibold text-white">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => changeQuantity(item.product.id, item.quantity + 1)}
                  disabled={item.quantity >= item.product.stock}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700 text-zinc-300 transition hover:border-red-600 hover:text-red-500 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <span className="text-base font-bold text-white">
                {formatAED(item.product.price * item.quantity)}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
