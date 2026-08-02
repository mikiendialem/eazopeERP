import { Router } from "express";
import { authenticate, requirePermission } from "../middleware/auth.middleware";
import * as ctrl from "../controllers/inventory.controller";

const router = Router();
router.use(authenticate);

router.post("/receive/:shipmentId", requirePermission("warehouse:receive"), ctrl.receiveHandler);
router.post("/adjust", requirePermission("inventory:adjust"), ctrl.adjustHandler);
router.get("/", requirePermission("inventory:view"), ctrl.listHandler);
router.get("/low-stock", requirePermission("inventory:view"), ctrl.lowStockHandler);
router.get("/:id/transactions", requirePermission("inventory:view"), ctrl.transactionHistoryHandler);

export default router;
