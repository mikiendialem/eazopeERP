import { Request, Response, NextFunction } from "express";
import { createWarehouseSchema, updateWarehouseSchema } from "../validators/warehouse.validator";
import * as warehouseService from "../services/warehouse.service";

export async function createWarehouseHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createWarehouseSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.status(201).json(await warehouseService.createWarehouse(parsed.data));
  } catch (err) { next(err); }
}

export async function listWarehousesHandler(_req: Request, res: Response, next: NextFunction) {
  try { res.json(await warehouseService.listWarehouses()); } catch (err) { next(err); }
}

export async function updateWarehouseHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = updateWarehouseSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.json(await warehouseService.updateWarehouse(Number(req.params.id), parsed.data));
  } catch (err) { next(err); }
}
