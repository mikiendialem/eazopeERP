import { Router } from "express";
import { authenticate, requirePermission } from "../middleware/auth.middleware";
import * as ctrl from "../controllers/warehouse.controller";

const router = Router();
router.use(authenticate);

router.get("/", ctrl.listWarehousesHandler);
router.post("/", requirePermission("warehouse:manage"), ctrl.createWarehouseHandler);
router.patch("/:id", requirePermission("warehouse:manage"), ctrl.updateWarehouseHandler);

export default router;
