import { Request, Response, NextFunction } from "express";
import { createCustomerSchema, updateCustomerSchema } from "../validators/customer.validator";
import * as customerService from "../services/customer.service";

export async function createCustomerHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createCustomerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.status(201).json(await customerService.createCustomer(parsed.data));
  } catch (err) { next(err); }
}

export async function listCustomersHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await customerService.listCustomers(req.query.search as string | undefined)); } catch (err) { next(err); }
}

export async function getCustomerHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await customerService.getCustomer(Number(req.params.id))); } catch (err) { next(err); }
}

export async function updateCustomerHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = updateCustomerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.json(await customerService.updateCustomer(Number(req.params.id), parsed.data));
  } catch (err) { next(err); }
}

export async function archiveCustomerHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await customerService.archiveCustomer(Number(req.params.id))); } catch (err) { next(err); }
}

export async function creditStatusHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await customerService.getCustomerCreditStatus(Number(req.params.id))); } catch (err) { next(err); }
}
