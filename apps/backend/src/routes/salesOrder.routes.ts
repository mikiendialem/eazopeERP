import { Router } from "express";
import { authenticate, requirePermission } from "../middleware/auth.middleware";
import * as ctrl from "../controllers/salesOrder.controller";

const router = Router();
router.use(authenticate);

router.post("/", requirePermission("sales:create"), ctrl.createQuotationHandler);
router.post("/:id/confirm", requirePermission("sales:create"), ctrl.confirmHandler);
router.post("/:id/cancel", requirePermission("sales:create"), ctrl.cancelHandler);
router.post("/:id/generate-invoice", requirePermission("invoice:generate"), ctrl.generateInvoiceHandler);
router.get("/", requirePermission("po:view"), ctrl.listHandler);
router.get("/:id", requirePermission("po:view"), ctrl.getHandler);

export default router;
