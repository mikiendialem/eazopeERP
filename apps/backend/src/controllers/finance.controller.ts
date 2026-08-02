import { Request, Response, NextFunction } from "express";
import {
  recordCustomerPaymentSchema, recordSupplierPaymentSchema, createExpenseSchema,
} from "../validators/finance.validator";
import * as paymentService from "../services/payment.service";
import * as reportService from "../services/report.service";

export async function recordCustomerPaymentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = recordCustomerPaymentSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.status(201).json(await paymentService.recordCustomerPayment({ ...parsed.data, recordedBy: req.user!.userId }));
  } catch (err) { next(err); }
}

export async function recordSupplierPaymentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = recordSupplierPaymentSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.status(201).json(await paymentService.recordSupplierPayment({ ...parsed.data, recordedBy: req.user!.userId }));
  } catch (err) { next(err); }
}

export async function createExpenseHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createExpenseSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.status(201).json(await paymentService.createExpense({ ...parsed.data, recordedBy: req.user!.userId }));
  } catch (err) { next(err); }
}

function parseDateRange(req: Request) {
  const from = req.query.from ? new Date(req.query.from as string) : new Date(new Date().getFullYear(), 0, 1);
  const to = req.query.to ? new Date(req.query.to as string) : new Date();
  return { from, to };
}

export async function salesReportHandler(req: Request, res: Response, next: NextFunction) {
  try { const { from, to } = parseDateRange(req); res.json(await reportService.getSalesReport(from, to)); } catch (err) { next(err); }
}

export async function purchaseReportHandler(req: Request, res: Response, next: NextFunction) {
  try { const { from, to } = parseDateRange(req); res.json(await reportService.getPurchaseReport(from, to)); } catch (err) { next(err); }
}

export async function inventoryValuationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const warehouseId = req.query.warehouseId ? Number(req.query.warehouseId) : undefined;
    res.json(await reportService.getInventoryValuationReport(warehouseId));
  } catch (err) { next(err); }
}

export async function financialSummaryHandler(req: Request, res: Response, next: NextFunction) {
  try { const { from, to } = parseDateRange(req); res.json(await reportService.getFinancialSummary(from, to)); } catch (err) { next(err); }
}
