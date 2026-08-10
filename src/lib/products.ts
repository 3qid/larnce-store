import { prisma } from "@/lib/prisma";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PrismaAny = any;

export interface ProductQuery {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
  categoryId: string;
}

export interface ProductsResult {
  products: ProductListItem[];
  totalCount: number;
  totalPages: number;
  page: number;
  pageSize: number;
  categories: { id: string; name: string; slug: string }[];
}

function parseSort(sort?: string): PrismaAny {
  if (sort === "price_asc") return { price: "asc" };
  if (sort === "price_desc") return { price: "desc" };
  if (sort === "name_asc") return { name: "asc" };
  return { createdAt: "desc" };
}

function buildWhere(query: ProductQuery): PrismaAny {
  const where: PrismaAny = { isPublished: true };

  if (query.q) {
    where.OR = [
      { name: { contains: query.q, mode: "insensitive" } },
      { description: { contains: query.q, mode: "insensitive" } },
    ];
  }

  if (query.category) {
    where.category = { slug: query.category };
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.price = {};
    if (query.minPrice !== undefined && !isNaN(query.minPrice)) {
      where.price.gte = query.minPrice;
    }
    if (query.maxPrice !== undefined && !isNaN(query.maxPrice)) {
      where.price.lte = query.maxPrice;
    }
  }

  if (query.inStock) {
    where.stock = { gt: 0 };
  }

  return where;
}

export async function getProducts(query: ProductQuery): Promise<ProductsResult> {
  const page = Math.max(1, query.page || 1);
  const pageSize = query.pageSize || 12;
  const where = buildWhere(query);
  const orderBy = parseSort(query.sort);

  const [productsRaw, totalCount, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({
      select: { id: true, name: true, slug: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const products = productsRaw.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: Number(p.price),
    stock: p.stock,
    images: p.images,
    categoryId: p.categoryId,
  }));

  return {
    products,
    totalCount,
    totalPages: Math.ceil(totalCount / pageSize),
    page,
    pageSize,
    categories,
  };
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!product) return null;

  const related = await prisma.product.findMany({
    where: {
      isPublished: true,
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    take: 4,
  });

  return {
    product: {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: Number(product.price),
      stock: product.stock,
      images: product.images,
      categoryId: product.categoryId,
      category: {
        id: product.category.id,
        name: product.category.name,
        slug: product.category.slug,
      },
      createdAt: product.createdAt,
    },
    related: related.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: Number(p.price),
      stock: p.stock,
      images: p.images,
      categoryId: p.categoryId,
    })),
  };
}
