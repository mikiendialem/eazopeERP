import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";
import type { RoleName } from "../features/auth/types";

// Use alongside ProtectedRoute for pages restricted to specific roles:
// <Route element={<ProtectedRoute />}>
//   <Route element={<RequireRole roles={["admin"]} />}>
//     <Route path="/admin/users" element={<UserManagementPage />} />
//   </Route>
// </Route>
export default function RequireRole({ roles }: { roles: RoleName[] }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
