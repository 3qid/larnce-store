import { FREE_DELIVERY_THRESHOLD } from "@/lib/delivery";
import { formatAED } from "@/lib/currency";

export default function OrderSummary({
  subtotal,
  deliveryFee,
  total,
  children,
}: {
  subtotal: number;
  deliveryFee: number;
  total: number;
  children?: React.ReactNode;
}) {
  const remainingForFree = FREE_DELIVERY_THRESHOLD - subtotal;

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
      <h2 className="text-lg font-semibold text-white">Order Summary</h2>

      {remainingForFree > 0 ? (
        <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-400">
          Add <span className="font-bold">{formatAED(remainingForFree)}</span>{" "}
          more to get <span className="font-bold">FREE delivery</span>
        </p>
      ) : (
        <p className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-400">
          You&apos;ve unlocked <span className="font-bold">FREE delivery</span>
        </p>
      )}

      <div className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-zinc-400">Subtotal</span>
          <span className="text-zinc-100">{formatAED(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-zinc-400">Delivery</span>
          {deliveryFee === 0 ? (
            <span className="font-semibold text-emerald-400">FREE</span>
          ) : (
            <span className="text-zinc-100">{formatAED(deliveryFee)}</span>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-zinc-800 pt-4">
          <span className="text-base font-medium text-zinc-300">Total</span>
          <span className="text-2xl font-bold text-white">
            {formatAED(total)}
          </span>
        </div>
      </div>

      {children}
    </div>
  );
}
