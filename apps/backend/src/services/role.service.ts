import { prisma } from "../config/db";

// Roles are seeded, not created through the UI (see prisma/seed.ts) — this
// just lists them so the User Management screen can populate a role picker.
export async function listRoles() {
  return prisma.role.findMany({ select: { id: true, name: true }, orderBy: { id: "asc" } });
}
