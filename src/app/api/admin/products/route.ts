import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  const data = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: Number(p.price),
    stock: p.stock,
    isPublished: p.isPublished,
    images: p.images,
    categoryId: p.categoryId,
    category: { id: p.category.id, name: p.category.name, slug: p.category.slug },
  }));

  return NextResponse.json({ success: true, data });
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const { name, slug, description, price, stock, images, categoryId, isPublished } = body;

    if (!name || !slug || !description || price === undefined || !categoryId) {
      return NextResponse.json(
        { success: false, error: "name, slug, description, price and categoryId are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: "A product with this slug already exists." },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        price: Number(price),
        stock: parseInt(stock, 10) || 0,
        images: Array.isArray(images) ? images : [],
        categoryId,
        isPublished: isPublished !== false,
      },
    });

    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (err) {
    console.error("❌ [POST /api/admin/products]:", err);
    return NextResponse.json({ success: false, error: "Failed to create product." }, { status: 500 });
  }
}
