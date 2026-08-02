import { Router } from "express";
import { authenticate, requirePermission } from "../middleware/auth.middleware";
import * as ctrl from "../controllers/shipment.controller";

const router = Router();
router.use(authenticate);

router.post("/", requirePermission("shipment:manage"), ctrl.createShipmentHandler);
router.patch("/:id/status", requirePermission("shipment:manage"), ctrl.updateStatusHandler);
router.post("/customs", requirePermission("customs:manage"), ctrl.recordCustomsHandler);
router.get("/", requirePermission("po:view"), ctrl.listShipmentsHandler);
router.get("/:id", requirePermission("po:view"), ctrl.getShipmentHandler);

export default router;
