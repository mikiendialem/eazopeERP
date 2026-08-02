import crypto from "crypto";
import { prisma } from "../config/db";
import { hashPassword } from "../utils/auth.util";

export async function createUser(input: { fullName: string; email: string; password: string; roleId: number }) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new Error("Email already in use");

  const passwordHash = await hashPassword(input.password);
  return prisma.user.create({
    data: { fullName: input.fullName, email: input.email, passwordHash, roleId: input.roleId },
    select: { id: true, fullName: true, email: true, roleId: true, isActive: true },
  });
}

export async function listUsers() {
  return prisma.user.findMany({
    where: { deletedAt: null },
    include: { role: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function updateUser(id: number, input: { fullName?: string; roleId?: number; isActive?: boolean }) {
  return prisma.user.update({
    where: { id },
    data: input,
    select: { id: true, fullName: true, email: true, roleId: true, isActive: true },
  });
}

// Deactivate, not delete — preserves referential history (POs created_by, approvals, etc.)
export async function deactivateUser(id: number) {
  return prisma.user.update({ where: { id }, data: { isActive: false } });
}

export async function resetUserPassword(id: number) {
  const temporaryPassword = `Temp-${crypto.randomBytes(5).toString("hex")}`;
  const passwordHash = await hashPassword(temporaryPassword);

  await prisma.$transaction([
    prisma.refreshToken.updateMany({
      where: { userId: id, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
    prisma.user.update({
      where: { id },
      data: { passwordHash },
    }),
  ]);

  return { temporaryPassword };
}
