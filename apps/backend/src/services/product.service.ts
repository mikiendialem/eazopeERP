import { prisma } from "../config/db";

export async function createCategory(name: string) {
  return prisma.category.create({ data: { name } });
}

export async function listCategories() {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
}

export async function createProduct(input: any) {
  const existing = await prisma.product.findUnique({ where: { sku: input.sku } });
  if (existing) throw new Error("SKU already exists");
  return prisma.product.create({ data: input });
}

export async function listProducts(filters: { categoryId?: number; search?: string }) {
  return prisma.product.findMany({
    where: {
      deletedAt: null,
      categoryId: filters.categoryId,
      ...(filters.search && {
        OR: [
          { name: { contains: filters.search, mode: "insensitive" } },
          { sku: { contains: filters.search, mode: "insensitive" } },
        ],
      }),
    },
    include: { category: { select: { name: true } } },
    orderBy: { name: "asc" },
  });
}

export async function getProduct(id: number) {
  const product = await prisma.product.findFirst({ where: { id, deletedAt: null }, include: { category: true } });
  if (!product) throw new Error("Product not found");
  return product;
}

export async function updateProduct(id: number, input: any) {
  return prisma.product.update({ where: { id }, data: input });
}

export async function archiveProduct(id: number) {
  return prisma.product.update({ where: { id }, data: { isActive: false, deletedAt: new Date() } });
}
