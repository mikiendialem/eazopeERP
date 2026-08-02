import { Request, Response, NextFunction } from "express";
import * as roleService from "../services/role.service";

export async function listRolesHandler(_req: Request, res: Response, next: NextFunction) {
  try { res.json(await roleService.listRoles()); } catch (err) { next(err); }
}
