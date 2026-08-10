import { NextRequest } from "next/server";
import { getProducts } from "@/lib/products";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const query = {
      q: searchParams.get("q") || undefined,
      category: searchParams.get("category") || undefined,
      minPrice: searchParams.get("minPrice")
        ? parseFloat(searchParams.get("minPrice")!)
        : undefined,
      maxPrice: searchParams.get("maxPrice")
        ? parseFloat(searchParams.get("maxPrice")!)
        : undefined,
      inStock: searchParams.get("inStock") === "true",
      sort: searchParams.get("sort") || undefined,
      page: searchParams.get("page")
        ? parseInt(searchParams.get("page")!, 10)
        : 1,
      pageSize: searchParams.get("pageSize")
        ? Math.min(50, parseInt(searchParams.get("pageSize")!, 10) || 12)
        : 12,
    };

    const data = await getProducts(query);

    return Response.json({ success: true, data });
  } catch (error) {
    console.error("❌ [GET /api/products]:", error);
    return Response.json(
      { success: false, error: "Failed to fetch products." },
      { status: 500 }
    );
  }
}
