import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import CartItems from "@/components/cart/CartItems";
import OrderSummary from "@/components/cart/OrderSummary";
import { getArrivalDate, formatArrival, getDeliveryFee } from "@/lib/delivery";

export const revalidate = 0;

export default async function CartPage() {
  const session = await auth();

  if (!session?.user?.id) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#09090B] px-4 text-zinc-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">Your Cart</h1>
          <p className="mt-3 text-sm text-zinc-400">
            Please log in to view your cart.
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

  const cart = await prisma.cart.findUnique({
    where: { userId: session.user.id },
    include: {
      items: {
        include: { product: { include: { category: true } } },
        orderBy: { id: "asc" },
      },
    },
  });

  const items = (cart?.items || []).map((item) => ({
    id: item.id,
    quantity: item.quantity,
    category: item.product.category.name,
    arrivalDate: formatArrival(getArrivalDate(item.productId)),
    product: {
      id: item.product.id,
      name: item.product.name,
      slug: item.product.slug,
      price: Number(item.product.price),
      stock: item.product.stock,
      images: item.product.images,
    },
  }));

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const deliveryFee = getDeliveryFee(subtotal);
  const total = subtotal + deliveryFee;

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 selection:bg-red-600 selection:text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex items-baseline justify-between">
          <h1 className="text-3xl font-bold text-white">Your Cart</h1>
          {items.length > 0 && (
            <span className="text-sm text-zinc-500">
              {items.length} item{items.length > 1 ? "s" : ""}
            </span>
          )}
        </div>

        {items.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-zinc-800 py-20 text-center">
            <p className="text-lg font-semibold text-zinc-300">
              Your cart is empty
            </p>
            <p className="mt-2 text-sm text-zinc-500">
              Browse the store and add some games to get started.
            </p>
            <Link
              href="/products"
              className="mt-6 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-5">
            {/* Items */}
            <div className="lg:col-span-3">
              <CartItems items={items} />

              <Link
                href="/products"
                className="mt-6 inline-block text-sm text-red-500 hover:underline"
              >
                ← Continue shopping
              </Link>
            </div>

            {/* Summary */}
            <div className="lg:col-span-2">
              <div className="sticky top-6">
                <OrderSummary subtotal={subtotal} deliveryFee={deliveryFee} total={total}>
                  <Link
                    href="/checkout"
                    className="mt-5 block w-full rounded-xl bg-red-600 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-red-700"
                  >
                    Proceed to Checkout
                  </Link>
                </OrderSummary>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
