import { Router } from "express";
import { authenticate, requirePermission } from "../middleware/auth.middleware";
import * as ctrl from "../controllers/purchaseOrder.controller";

const router = Router();
router.use(authenticate);

router.post("/", requirePermission("po:create"), ctrl.createDraftHandler);
router.post("/:id/submit", requirePermission("po:create"), ctrl.submitHandler);
router.post("/:id/approve", requirePermission("po:approve"), ctrl.approveHandler);
router.post("/:id/reject", requirePermission("po:approve"), ctrl.rejectHandler);
router.post("/:id/resubmit", requirePermission("po:create"), ctrl.resubmitHandler);
router.post("/:id/mark-sent", requirePermission("po:create"), ctrl.markSentHandler);
router.get("/", requirePermission("po:view"), ctrl.listHandler);
router.get("/:id", requirePermission("po:view"), ctrl.getHandler);

export default router;
