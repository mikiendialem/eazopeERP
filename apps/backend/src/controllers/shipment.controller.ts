import { Request, Response, NextFunction } from "express";
import {
  createShipmentSchema, updateShipmentStatusSchema, recordCustomsSchema,
} from "../validators/purchaseOrder.validator";
import * as shipmentService from "../services/shipment.service";

export async function createShipmentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createShipmentSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.status(201).json(await shipmentService.createShipment(parsed.data));
  } catch (err) { next(err); }
}

export async function updateStatusHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = updateShipmentStatusSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.json(await shipmentService.updateShipmentStatus(Number(req.params.id), parsed.data.status));
  } catch (err) { next(err); }
}

export async function recordCustomsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = recordCustomsSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.status(201).json(await shipmentService.recordCustomsClearance(parsed.data));
  } catch (err) { next(err); }
}

export async function getShipmentHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await shipmentService.getShipment(Number(req.params.id))); } catch (err) { next(err); }
}

export async function listShipmentsHandler(_req: Request, res: Response, next: NextFunction) {
  try { res.json(await shipmentService.listShipments()); } catch (err) { next(err); }
}
