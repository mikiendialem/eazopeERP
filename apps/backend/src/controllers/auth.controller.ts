import { Request, Response, NextFunction } from "express";
import { loginSchema, refreshSchema } from "../validators/auth.validator";
import * as authService from "../services/auth.service";

export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const result = await authService.login(parsed.data.email, parsed.data.password);
    res.json(result);
  } catch (err) { next(err); }
}

export async function refreshHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = refreshSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const result = await authService.refresh(parsed.data.refreshToken);
    res.json(result);
  } catch (err) { next(err); }
}

export async function logoutHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = refreshSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    await authService.logout(parsed.data.refreshToken);
    res.status(204).send();
  } catch (err) { next(err); }
}
