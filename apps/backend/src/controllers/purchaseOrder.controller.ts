import { Request, Response, NextFunction } from "express";
import { createPurchaseOrderSchema, rejectPurchaseOrderSchema } from "../validators/purchaseOrder.validator";
import * as poService from "../services/purchaseOrder.service";

export async function createDraftHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createPurchaseOrderSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const po = await poService.createDraftPO({ ...parsed.data, createdBy: req.user!.userId });
    res.status(201).json(po);
  } catch (err) { next(err); }
}

export async function submitHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await poService.submitPO(Number(req.params.id), req.user!.userId)); } catch (err) { next(err); }
}

export async function approveHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await poService.approvePO(Number(req.params.id), req.user!.userId)); } catch (err) { next(err); }
}

export async function rejectHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = rejectPurchaseOrderSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.json(await poService.rejectPO(Number(req.params.id), req.user!.userId, parsed.data.reason));
  } catch (err) { next(err); }
}

export async function resubmitHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await poService.resubmitPO(Number(req.params.id), req.user!.userId)); } catch (err) { next(err); }
}

export async function markSentHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await poService.markSentToSupplier(Number(req.params.id), req.user!.userId)); } catch (err) { next(err); }
}

export async function listHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await poService.listPurchaseOrders({ status: req.query.status as any })); } catch (err) { next(err); }
}

export async function getHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await poService.getPurchaseOrder(Number(req.params.id))); } catch (err) { next(err); }
}
