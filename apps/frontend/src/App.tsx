import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./features/auth/components/LoginPage";
import UserManagementPage from "./features/users/components/UserManagementPage";
import AuthenticatedLayout from "./routes/AuthenticatedLayout";
import DashboardPage from "./routes/DashboardPlaceholder";
import ProtectedRoute from "./routes/ProtectedRoute";
import RequireRole from "./routes/RequireRole";
import ProductsPage from "./features/products/components/ProductsPage";
import CustomersPage from "./features/customers/components/CustomersPage";
import SuppliersPage from "./features/suppliers/components/SuppliersPage";
import WarehousesPage from "./features/warehouse/components/WarehousesPage";
import ProcurementPage from "./features/procurement/components/ProcurementPage";
import InventoryPage from "./features/inventory/components/InventoryPage";
import SalesPage from "./features/sales/components/SalesPage";
import FinancePage from "./features/finance/components/FinancePage";
import ReportsPage from "./features/reports/components/ReportsPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AuthenticatedLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/procurement" element={<ProcurementPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/sales" element={<SalesPage />} />
          <Route path="/finance" element={<FinancePage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/warehouse" element={<WarehousesPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/suppliers" element={<SuppliersPage />} />
          <Route path="/products" element={<ProductsPage />} />

          <Route element={<RequireRole roles={["admin"]} />}>
            <Route path="/admin/users" element={<UserManagementPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}