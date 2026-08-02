import { execSync } from "child_process";
import { prisma } from "../config/db";
import { beforeAll, afterEach, afterAll } from "vitest";

beforeAll(() => {
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL },
  });
});

afterEach(async () => {
  // Truncate in dependency order — fastest reliable reset between tests
  const tables = [
    "Payment", "Invoice", "SalesOrderItem", "SalesOrder",
    "InventoryTransaction", "Inventory",
    "CustomsClearance", "Shipment", "PurchaseOrderItem", "PurchaseOrder",
    "AuditLog", "Expense", "ExchangeRate", "SystemSetting",
    "Product", "Category", "Supplier", "Customer", "Warehouse",
    "RefreshToken", "User", "RolePermission", "Permission", "Role",
  ];
  for (const table of tables) {
    await prisma.$executeRawUnsafe(`TRUNCATE TABLE "${table}" RESTART IDENTITY CASCADE`);
  }
});

afterAll(async () => prisma.$disconnect());
