import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await params;
    const body = await request.json();
    const { name, slug, description, price, stock, images, categoryId, isPublished } = body;

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return NextResponse.json({ success: false, error: "Product not found." }, { status: 404 });
    }

    if (slug) {
      const clash = await prisma.product.findFirst({
        where: { slug, id: { not: id } },
      });
      if (clash) {
        return NextResponse.json(
          { success: false, error: "A product with this slug already exists." },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        name: name !== undefined ? name : product.name,
        slug: slug !== undefined ? slug : product.slug,
        description: description !== undefined ? description : product.description,
        price: price !== undefined ? Number(price) : product.price,
        stock: stock !== undefined ? parseInt(stock, 10) || 0 : product.stock,
        images: Array.isArray(images) ? images : product.images,
        categoryId: categoryId !== undefined ? categoryId : product.categoryId,
        isPublished: isPublished !== undefined ? isPublished : product.isPublished,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error("❌ [PATCH /api/admin/products/[id]]:", err);
    return NextResponse.json({ success: false, error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("❌ [DELETE /api/admin/products/[id]]:", err);
    return NextResponse.json({ success: false, error: "Failed to delete product." }, { status: 500 });
  }
}
