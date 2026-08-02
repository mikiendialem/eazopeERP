import { Router } from "express";
import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import productRoutes from "./product.routes";
import supplierRoutes from "./supplier.routes";
import customerRoutes from "./customer.routes";
import warehouseRoutes from "./warehouse.routes";
import roleRoutes from "./role.routes";
import purchaseOrderRoutes from "./purchaseOrder.routes";
import shipmentRoutes from "./shipment.routes";
import inventoryRoutes from "./inventory.routes";
import salesOrderRoutes from "./salesOrder.routes";
import financeRoutes from "./finance.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/products", productRoutes);
router.use("/suppliers", supplierRoutes);
router.use("/customers", customerRoutes);
router.use("/warehouses", warehouseRoutes);
router.use("/roles", roleRoutes);
router.use("/purchase-orders", purchaseOrderRoutes);
router.use("/shipments", shipmentRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/sales-orders", salesOrderRoutes);
router.use("/finance", financeRoutes);

export default router;
