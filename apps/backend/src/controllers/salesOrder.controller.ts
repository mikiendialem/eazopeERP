import { Request, Response, NextFunction } from "express";
import { createQuotationSchema, generateInvoiceSchema } from "../validators/salesOrder.validator";
import * as salesOrderService from "../services/salesOrder.service";
import * as invoiceService from "../services/invoice.service";

export async function createQuotationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createQuotationSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.status(201).json(await salesOrderService.createQuotation({ ...parsed.data, createdBy: req.user!.userId }));
  } catch (err) { next(err); }
}

export async function confirmHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await salesOrderService.confirmSalesOrder(Number(req.params.id), req.user!.userId)); } catch (err) { next(err); }
}

export async function cancelHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await salesOrderService.cancelSalesOrder(Number(req.params.id))); } catch (err) { next(err); }
}

export async function generateInvoiceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = generateInvoiceSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.status(201).json(await invoiceService.generateInvoice(Number(req.params.id), parsed.data.dueInDays));
  } catch (err) { next(err); }
}

export async function listHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await salesOrderService.listSalesOrders({ status: req.query.status as string | undefined })); } catch (err) { next(err); }
}

export async function getHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await salesOrderService.getSalesOrder(Number(req.params.id))); } catch (err) { next(err); }
}
