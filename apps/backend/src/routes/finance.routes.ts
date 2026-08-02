import { Router } from "express";
import { authenticate, requirePermission } from "../middleware/auth.middleware";
import * as ctrl from "../controllers/finance.controller";

const router = Router();
router.use(authenticate);

router.post("/payments/customer", requirePermission("payment:record"), ctrl.recordCustomerPaymentHandler);
router.post("/payments/supplier", requirePermission("payment:record"), ctrl.recordSupplierPaymentHandler);
router.post("/expenses", requirePermission("expense:manage"), ctrl.createExpenseHandler);
router.get("/reports/sales", requirePermission("report:view"), ctrl.salesReportHandler);
router.get("/reports/purchases", requirePermission("report:view"), ctrl.purchaseReportHandler);
router.get("/reports/inventory-valuation", requirePermission("report:view"), ctrl.inventoryValuationHandler);
router.get("/reports/summary", requirePermission("report:view"), ctrl.financialSummaryHandler);

export default router;
