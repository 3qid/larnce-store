import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Stripe is not configured." }, { status: 503 });
  }

  const payload = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    console.error("❌ [webhook] Invalid signature:", error);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const checkoutSession = event.data.object as Stripe.Checkout.Session;
      const orderId = checkoutSession.metadata?.orderId;

      const order = orderId
        ? await prisma.order.findUnique({ where: { id: orderId } })
        : await prisma.order.findUnique({ where: { stripeSessionId: checkoutSession.id } });

      if (order && order.status === "PENDING") {
        await prisma.$transaction(async (tx) => {
          const items = await tx.orderItem.findMany({
            where: { orderId: order.id },
          });

          for (const item of items) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { decrement: item.quantity } },
            });
          }

          await tx.order.update({
            where: { id: order.id },
            data: {
              status: "PAID",
              stripePaymentIntent:
                typeof checkoutSession.payment_intent === "string"
                  ? checkoutSession.payment_intent
                  : undefined,
            },
          });

          await tx.cartItem.deleteMany({
            where: { cart: { userId: order.userId } },
          });
        });
      }
    }

    if (event.type === "checkout.session.expired") {
      const checkoutSession = event.data.object as Stripe.Checkout.Session;
      const orderId = checkoutSession.metadata?.orderId;

      const order = orderId
        ? await prisma.order.findUnique({ where: { id: orderId } })
        : await prisma.order.findUnique({ where: { stripeSessionId: checkoutSession.id } });

      if (order && order.status === "PENDING") {
        await prisma.order.update({
          where: { id: order.id },
          data: { status: "CANCELLED" },
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("❌ [webhook] handler error:", error);
    return NextResponse.json({ error: "Webhook handler failed." }, { status: 500 });
  }
}
