import { Router } from "express";
import { authenticate, requirePermission } from "../middleware/auth.middleware";
import * as ctrl from "../controllers/customer.controller";

const router = Router();
router.use(authenticate);

router.get("/", ctrl.listCustomersHandler);
router.get("/:id", ctrl.getCustomerHandler);
router.get("/:id/credit-status", ctrl.creditStatusHandler);
router.post("/", requirePermission("customer:manage"), ctrl.createCustomerHandler);
router.patch("/:id", requirePermission("customer:manage"), ctrl.updateCustomerHandler);
router.delete("/:id", requirePermission("customer:manage"), ctrl.archiveCustomerHandler);

export default router;
