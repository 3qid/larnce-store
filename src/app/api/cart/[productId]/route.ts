import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
  }

  try {
    const { productId } = await params;
    const body = await request.json();
    const quantity = parseInt(body?.quantity, 10);

    if (isNaN(quantity) || quantity < 0) {
      return NextResponse.json({ success: false, error: "Invalid quantity." }, { status: 400 });
    }

    const cart = await prisma.cart.findUnique({ where: { userId: session.user.id } });
    if (!cart) {
      return NextResponse.json({ success: false, error: "Cart not found." }, { status: 404 });
    }

    const existing = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: "Item not in cart." }, { status: 404 });
    }

    if (quantity === 0) {
      await prisma.cartItem.delete({ where: { id: existing.id } });
    } else {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ [PATCH /api/cart/[productId]]:", error);
    return NextResponse.json({ success: false, error: "Failed to update cart." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
  }

  try {
    const { productId } = await params;
    const cart = await prisma.cart.findUnique({ where: { userId: session.user.id } });
    if (!cart) {
      return NextResponse.json({ success: false, error: "Cart not found." }, { status: 404 });
    }

    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id, productId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ [DELETE /api/cart/[productId]]:", error);
    return NextResponse.json({ success: false, error: "Failed to remove item." }, { status: 500 });
  }
}
