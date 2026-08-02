import { Request, Response, NextFunction } from "express";
import { createSupplierSchema, updateSupplierSchema } from "../validators/supplier.validator";
import * as supplierService from "../services/supplier.service";

export async function createSupplierHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createSupplierSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.status(201).json(await supplierService.createSupplier(parsed.data));
  } catch (err) { next(err); }
}

export async function listSuppliersHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await supplierService.listSuppliers(req.query.search as string | undefined)); } catch (err) { next(err); }
}

export async function getSupplierHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await supplierService.getSupplier(Number(req.params.id))); } catch (err) { next(err); }
}

export async function updateSupplierHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = updateSupplierSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.json(await supplierService.updateSupplier(Number(req.params.id), parsed.data));
  } catch (err) { next(err); }
}

export async function archiveSupplierHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await supplierService.archiveSupplier(Number(req.params.id))); } catch (err) { next(err); }
}
