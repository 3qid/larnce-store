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
    const { name, slug, description } = body;

    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      return NextResponse.json({ success: false, error: "Category not found." }, { status: 404 });
    }

    if (slug) {
      const clash = await prisma.category.findFirst({
        where: { slug, id: { not: id } },
      });
      if (clash) {
        return NextResponse.json(
          { success: false, error: "A category with this slug already exists." },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: name !== undefined ? name : category.name,
        slug: slug !== undefined ? slug : category.slug,
        description: description !== undefined ? description : category.description,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error("❌ [PATCH /api/admin/categories/[id]]:", err);
    return NextResponse.json({ success: false, error: "Failed to update category." }, { status: 500 });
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
    const productsCount = await prisma.product.count({ where: { categoryId: id } });
    if (productsCount > 0) {
      return NextResponse.json(
        { success: false, error: `Cannot delete: ${productsCount} product(s) use this category.` },
        { status: 400 }
      );
    }
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("❌ [DELETE /api/admin/categories/[id]]:", err);
    return NextResponse.json({ success: false, error: "Failed to delete category." }, { status: 500 });
  }
}
