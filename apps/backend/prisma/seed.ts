import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/utils/auth.util";

const prisma = new PrismaClient();

const ROLES = [
  "admin", "manager", "procurement_officer",
  "warehouse_officer", "sales_officer", "finance_officer",
];

// permission:name convention — module:action
const PERMISSIONS = [
  "user:manage",
  "product:manage", "supplier:manage", "customer:manage", "warehouse:manage",
  "po:create", "po:approve", "po:view",
  "shipment:manage", "customs:manage",
  "warehouse:receive", "inventory:adjust", "inventory:view",
  "sales:create", "invoice:generate",
  "payment:record", "expense:manage",
  "report:view",
];

const ROLE_PERMISSIONS: Record<string, string[]> = {
  admin: PERMISSIONS,
  manager: ["po:approve", "po:view", "inventory:view", "report:view"],
  procurement_officer: ["po:create", "po:view", "shipment:manage", "customs:manage", "supplier:manage", "product:manage"],
  warehouse_officer: ["warehouse:receive", "inventory:adjust", "inventory:view", "warehouse:manage"],
  sales_officer: ["sales:create", "invoice:generate", "inventory:view", "customer:manage"],
  finance_officer: ["payment:record", "expense:manage", "report:view"],
};

async function main() {
  const roleRecords = await Promise.all(
    ROLES.map((name) => prisma.role.upsert({ where: { name }, update: {}, create: { name } }))
  );

  const permissionRecords = await Promise.all(
    PERMISSIONS.map((name) => prisma.permission.upsert({ where: { name }, update: {}, create: { name } }))
  );

  for (const role of roleRecords) {
    const perms = ROLE_PERMISSIONS[role.name];
    for (const permName of perms) {
      const perm = permissionRecords.find((p) => p.name === permName)!;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: perm.id } },
        update: {},
        create: { roleId: role.id, permissionId: perm.id },
      });
    }
  }

  const adminRole = roleRecords.find((r) => r.name === "admin")!;
  await prisma.user.upsert({
    where: { email: "admin@eazope-erp.local" },
    update: {},
    create: {
      fullName: "System Admin",
      email: "admin@eazope-erp.local",
      passwordHash: await hashPassword("ChangeMe123!"),
      roleId: adminRole.id,
    },
  });

  // A starter exchange rate so PO creation works immediately in a fresh dev environment.
  await prisma.exchangeRate.create({
    data: { currency: "USD", rateToEtb: 135.0, effectiveDate: new Date() },
  });

  await prisma.systemSetting.upsert({
    where: { key: "approval_threshold_usd" },
    update: {},
    create: { key: "approval_threshold_usd", value: "5000" },
  });

  console.log("Seed complete. Default admin: admin@eazope-erp.local / ChangeMe123!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
