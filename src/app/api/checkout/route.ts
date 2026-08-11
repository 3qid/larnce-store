import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getDeliveryFee } from "@/lib/delivery";
import { getStripe } from "@/lib/stripe";
import { appUrl } from "@/lib/tokens";
import { toStripeAmount } from "@/lib/currency";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
  }

  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json(
      { success: false, error: "Payments are not configured yet." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const shippingAddress = (body?.shippingAddress as string)?.trim();

    if (!shippingAddress) {
      return NextResponse.json({ success: false, error: "Shipping address is required." }, { status: 400 });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: { items: { include: { product: true } } },
    });

    if (!cart || cart.items.length === 0) {
      return NextResponse.json({ success: false, error: "Your cart is empty." }, { status: 400 });
    }

    for (const item of cart.items) {
      if (item.product.stock <= 0) {
        return NextResponse.json(
          { success: false, error: `${item.product.name} is out of stock.` },
          { status: 400 }
        );
      }
      if (item.quantity > item.product.stock) {
        return NextResponse.json(
          { success: false, error: `Only ${item.product.stock} unit(s) of ${item.product.name} are available.` },
          { status: 400 }
        );
      }
    }

    const subtotal = cart.items.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity,
      0
    );
    const deliveryFee = getDeliveryFee(subtotal);
    const total = subtotal + deliveryFee;

    const userId = session.user.id;

    const order = await prisma.$transaction(async (tx) => {
      return tx.order.create({
        data: {
          userId,
          totalAmount: total,
          shippingAddress,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: Number(item.product.price),
            })),
          },
        },
        include: { items: true },
      });
    });

    const lineItems = cart.items.map((item) => ({
      price_data: {
        currency: "aed",
        product_data: {
          name: item.product.name,
        },
        unit_amount: toStripeAmount(Number(item.product.price)),
      },
      quantity: item.quantity,
    }));

    if (deliveryFee > 0) {
      lineItems.push({
        price_data: {
          currency: "aed",
          product_data: { name: "Delivery fee" },
          unit_amount: toStripeAmount(deliveryFee),
        },
        quantity: 1,
      });
    }

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      customer_email: (session.user as { email?: string })?.email || undefined,
      metadata: { orderId: order.id },
      success_url: `${appUrl()}/profile?placed=1`,
      cancel_url: `${appUrl()}/cart?cancelled=1`,
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { stripeSessionId: checkoutSession.id },
    });

    return NextResponse.json({ success: true, url: checkoutSession.url });
  } catch (error) {
    console.error("❌ [POST /api/checkout]:", error);
    return NextResponse.json({ success: false, error: "Failed to start checkout." }, { status: 500 });
  }
}
