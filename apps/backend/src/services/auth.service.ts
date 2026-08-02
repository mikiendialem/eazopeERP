import { prisma } from "../config/db";
import {
  hashPassword, verifyPassword, signAccessToken,
  generateRefreshToken, hashToken,
} from "../utils/auth.util";
import { addDays } from "date-fns";

export class AuthError extends Error {
  constructor(message: string, public statusCode = 401) { super(message); }
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  if (!user || !user.isActive) throw new AuthError("Invalid credentials");

  const validPassword = await verifyPassword(password, user.passwordHash);
  if (!validPassword) throw new AuthError("Invalid credentials");

  const accessToken = signAccessToken({ userId: user.id, roleId: user.roleId, roleName: user.role.name });
  const refreshToken = generateRefreshToken();
  await prisma.refreshToken.create({
    data: { userId: user.id, tokenHash: hashToken(refreshToken), expiresAt: addDays(new Date(), 7) },
  });

  return {
    accessToken,
    refreshToken,
    user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role.name },
  };
}

export async function refresh(rawRefreshToken: string) {
  const tokenHash = hashToken(rawRefreshToken);
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: { include: { role: true } } },
  });

  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    throw new AuthError("Invalid or expired refresh token");
  }

  // Rotate: revoke old token, issue new pair — prevents replay of a stolen refresh token
  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });

  const newRefreshToken = generateRefreshToken();
  await prisma.refreshToken.create({
    data: { userId: stored.userId, tokenHash: hashToken(newRefreshToken), expiresAt: addDays(new Date(), 7) },
  });

  const accessToken = signAccessToken({
    userId: stored.user.id, roleId: stored.user.roleId, roleName: stored.user.role.name,
  });

  return { accessToken, refreshToken: newRefreshToken };
}

export async function logout(rawRefreshToken: string) {
  const tokenHash = hashToken(rawRefreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
