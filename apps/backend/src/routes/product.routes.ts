import { Router } from "express";
import { authenticate, requirePermission } from "../middleware/auth.middleware";
import * as ctrl from "../controllers/product.controller";

const router = Router();
router.use(authenticate);

router.get("/categories", ctrl.listCategoriesHandler);
router.post("/categories", requirePermission("product:manage"), ctrl.createCategoryHandler);

router.get("/", ctrl.listProductsHandler);
router.get("/:id", ctrl.getProductHandler);
router.post("/", requirePermission("product:manage"), ctrl.createProductHandler);
router.patch("/:id", requirePermission("product:manage"), ctrl.updateProductHandler);
router.delete("/:id", requirePermission("product:manage"), ctrl.archiveProductHandler);

export default router;
