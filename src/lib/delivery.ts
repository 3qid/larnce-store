export const FREE_DELIVERY_THRESHOLD = 100;
export const DELIVERY_FEE = 5;

export function getDeliveryFee(subtotal: number): number {
  if (subtotal <= 0 || subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  return DELIVERY_FEE;
}

// Deterministic 2-5 day arrival estimate per product
export function getArrivalDays(productId: string): number {
  let hash = 0;
  for (const ch of productId) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return 2 + (hash % 4);
}

export function getArrivalDate(productId: string, base = new Date()): Date {
  const date = new Date(base);
  date.setDate(date.getDate() + getArrivalDays(productId));
  return date;
}

export function formatArrival(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}
