import { Request, Response, NextFunction } from "express";
import { inventoryAdjustSchema } from "../validators/finance.validator";
import * as inventoryService from "../services/inventory.service";

export async function receiveHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const warehouseId = Number(req.body.warehouseId);
    const result = await inventoryService.receiveShipment(
      Number(req.params.shipmentId), warehouseId, req.user!.userId
    );
    res.status(201).json(result);
  } catch (err) { next(err); }
}

export async function adjustHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = inventoryAdjustSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.json(await inventoryService.adjustInventory({ ...parsed.data, actorId: req.user!.userId }));
  } catch (err) { next(err); }
}

export async function listHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const warehouseId = req.query.warehouseId ? Number(req.query.warehouseId) : undefined;
    res.json(await inventoryService.listInventory(warehouseId));
  } catch (err) { next(err); }
}

export async function lowStockHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const warehouseId = req.query.warehouseId ? Number(req.query.warehouseId) : undefined;
    res.json(await inventoryService.getLowStockProducts(warehouseId));
  } catch (err) { next(err); }
}

export async function transactionHistoryHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await inventoryService.getInventoryTransactions(Number(req.params.id))); } catch (err) { next(err); }
}
