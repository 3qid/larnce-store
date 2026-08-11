export const CURRENCY = "AED";

const formatter = new Intl.NumberFormat("en-AE", {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 2,
});

export function formatAED(amount: number): string {
  return formatter.format(amount);
}

export function toStripeAmount(amount: number): number {
  return Math.round(amount * 100);
}
