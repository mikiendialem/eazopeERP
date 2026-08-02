import { NextFunction, Request, Response } from "express";
import * as userService from "../services/user.service";
import { createUserSchema, updateUserSchema } from "../validators/user.validator";

export async function createUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createUserSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const user = await userService.createUser(parsed.data);
    res.status(201).json(user);
  } catch (err) { next(err); }
}

export async function listUsersHandler(_req: Request, res: Response, next: NextFunction) {
  try { res.json(await userService.listUsers()); } catch (err) { next(err); }
}

export async function updateUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = updateUserSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const user = await userService.updateUser(Number(req.params.id), parsed.data);
    res.json(user);
  } catch (err) { next(err); }
}

export async function deactivateUserHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.deactivateUser(Number(req.params.id));
    res.json(user);
  } catch (err) { next(err); }
}

export async function resetUserPasswordHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await userService.resetUserPassword(Number(req.params.id));
    res.json(result);
  } catch (err) { next(err); }
}
