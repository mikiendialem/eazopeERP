import { Router } from "express";
import {
    createUserHandler,
    deactivateUserHandler,
    listUsersHandler,
    resetUserPasswordHandler,
    updateUserHandler,
} from "../controllers/user.controller";
import { authenticate, requirePermission } from "../middleware/auth.middleware";

const router = Router();
router.use(authenticate, requirePermission("user:manage"));

router.post("/", createUserHandler);
router.get("/", listUsersHandler);
router.patch("/:id", updateUserHandler);
router.delete("/:id", deactivateUserHandler); // soft — sets isActive: false
router.post("/:id/reset-password", resetUserPasswordHandler);

export default router;
