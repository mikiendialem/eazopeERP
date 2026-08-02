import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/auth.util";
import { prisma } from "../config/db";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: { userId: number; roleId: number; roleName: string };
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing access token" });
  }
  try {
    const payload = verifyAccessToken(header.split(" ")[1]);
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired access token" });
  }
}

// Checks a specific permission (e.g. "po:approve"), not just role name —
// lets Admin adjust what a role can do without a code change.
export function requirePermission(permissionName: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: "Unauthenticated" });

    const grant = await prisma.rolePermission.findFirst({
      where: {
        roleId: req.user.roleId,
        permission: { name: permissionName },
      },
    });

    if (!grant) {
      return res.status(403).json({ error: `Missing permission: ${permissionName}` });
    }
    next();
  };
}
