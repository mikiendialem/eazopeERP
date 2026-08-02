import { Router } from "express";
import { authenticate, requirePermission } from "../middleware/auth.middleware";
import * as ctrl from "../controllers/supplier.controller";

const router = Router();
router.use(authenticate);

router.get("/", ctrl.listSuppliersHandler);
router.get("/:id", ctrl.getSupplierHandler);
router.post("/", requirePermission("supplier:manage"), ctrl.createSupplierHandler);
router.patch("/:id", requirePermission("supplier:manage"), ctrl.updateSupplierHandler);
router.delete("/:id", requirePermission("supplier:manage"), ctrl.archiveSupplierHandler);

export default router;
