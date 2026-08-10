import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import CheckoutForm from "@/components/checkout/CheckoutForm";
import OrderSummary from "@/components/cart/OrderSummary";
import { getDeliveryFee } from "@/lib/delivery";

export const revalidate = 0;

export default async function CheckoutPage() {
  const session = await auth();

  if (!session?.user?.id) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#09090B] px-4 text-zinc-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">Checkout</h1>
          <p className="mt-3 text-sm text-zinc-400">
            Please log in to complete your order.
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
    include: { items: { include: { product: true } } },
  });

  const items = (cart?.items || []).map((item) => ({
    id: item.id,
    quantity: item.quantity,
    product: {
      id: item.product.id,
      name: item.product.name,
      price: Number(item.product.price),
    },
  }));

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const deliveryFee = getDeliveryFee(subtotal);
  const total = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#09090B] px-4 text-zinc-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">Checkout</h1>
          <p className="mt-3 text-sm text-zinc-400">
            Your cart is empty. Add some products first.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 selection:bg-red-600 selection:text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <h1 className="text-3xl font-bold text-white">Checkout</h1>

        <div className="mt-8 grid gap-8 lg:grid-cols-5">
          {/* Address form */}
          <div className="lg:col-span-3 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <h2 className="mb-4 text-lg font-semibold text-white">
              Shipping Details
            </h2>
            <CheckoutForm total={total} />
          </div>

          {/* Order summary */}
          <div className="lg:col-span-2">
            <OrderSummary subtotal={subtotal} deliveryFee={deliveryFee} total={total} />
          </div>
        </div>
      </div>
    </div>
  );
}
