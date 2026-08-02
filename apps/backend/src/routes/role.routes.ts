import { Router } from "express";
import { authenticate, requirePermission } from "../middleware/auth.middleware";
import { listRolesHandler } from "../controllers/role.controller";

const router = Router();
// Same permission as user management — only Admin needs to see/assign roles.
router.get("/", authenticate, requirePermission("user:manage"), listRolesHandler);

export default router;
