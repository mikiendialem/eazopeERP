import { prisma } from "../config/db";
import { hashPassword } from "../utils/auth.util";

export async function seedTestRole(name = "procurement_officer") {
  return prisma.role.create({ data: { name } });
}

export async function seedTestUser(roleName = "procurement_officer") {
  const role = await seedTestRole(roleName);
  return prisma.user.create({
    data: {
      fullName: "Test User",
      email: `test-${Date.now()}-${Math.random()}@example.com`,
      passwordHash: await hashPassword("password123"),
      roleId: role.id,
    },
  });
}

export async function seedTestSupplier() {
  return prisma.supplier.create({ data: { name: "Test Supplier", country: "China" } });
}

export async function seedTestCategory() {
  return prisma.category.create({ data: { name: "Pulp" } });
}

export async function seedTestProduct(overrides: Partial<{ purchasePriceUsd: number }> = {}) {
  const category = await seedTestCategory();
  return prisma.product.create({
    data: {
      sku: `SKU-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: "Test Pulp Roll",
      categoryId: category.id,
      purchasePriceUsd: overrides.purchasePriceUsd ?? 10,
      sellingPriceEtb: 3000,
      reorderLevel: 5,
    },
  });
}

export async function seedTestWarehouse() {
  return prisma.warehouse.create({ data: { name: "Main Warehouse" } });
}

export async function seedTestCustomer() {
  return prisma.customer.create({ data: { name: "Test Customer", creditLimitEtb: 100000 } });
}

export async function seedExchangeRate() {
  return prisma.exchangeRate.create({
    data: { currency: "USD", rateToEtb: 135, effectiveDate: new Date() },
  });
}
