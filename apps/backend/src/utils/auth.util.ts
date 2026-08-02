import bcrypt from "bcrypt";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

const SALT_ROUNDS = 12;

export const hashPassword = (plain: string) => bcrypt.hash(plain, SALT_ROUNDS);
export const verifyPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);

export interface AccessTokenPayload {
  userId: number;
  roleId: number;
  roleName: string;
}

export const signAccessToken = (payload: AccessTokenPayload) =>
  jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiry as jwt.SignOptions["expiresIn"],
  });

export const verifyAccessToken = (token: string): AccessTokenPayload =>
  jwt.verify(token, env.jwtAccessSecret) as AccessTokenPayload;

// Refresh tokens are opaque random strings, NOT JWTs — only their hash is stored,
// so a database leak alone doesn't hand out valid tokens.
export const generateRefreshToken = () => crypto.randomBytes(40).toString("hex");
export const hashToken = (token: string) => crypto.createHash("sha256").update(token).digest("hex");
