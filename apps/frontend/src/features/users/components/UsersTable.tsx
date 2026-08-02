import { useDeactivateUser, useResetUserPassword, useRoles, useUpdateUserRole } from "../hooks/useUsers";
import type { ManagedUser } from "../types";
import { formatRoleName } from "../utils";

export default function UsersTable({ users }: { users: ManagedUser[] }) {
  const { data: roles } = useRoles();
  const deactivateUser = useDeactivateUser();
  const resetPassword = useResetUserPassword();
  const updateRole = useUpdateUserRole();

  async function handleResetPassword(userId: number, userName: string) {
    const result = await resetPassword.mutateAsync(userId);
    window.alert(`Temporary password for ${userName}: ${result.temporaryPassword}`);
  }

  return (
    <div className="bg-surface border border-gray-800 rounded-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-800">
            <th className="text-left font-mono text-xs text-gray-500 uppercase px-4 py-3">Name</th>
            <th className="text-left font-mono text-xs text-gray-500 uppercase px-4 py-3">Email</th>
            <th className="text-left font-mono text-xs text-gray-500 uppercase px-4 py-3">Role</th>
            <th className="text-left font-mono text-xs text-gray-500 uppercase px-4 py-3">Status</th>
            <th className="text-right font-mono text-xs text-gray-500 uppercase px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-b border-gray-800 last:border-0">
              <td className="px-4 py-3 text-gray-100">{user.fullName}</td>
              <td className="px-4 py-3 font-mono text-xs text-gray-400">{user.email}</td>
              <td className="px-4 py-3">
                <select
                  value={user.roleId}
                  disabled={updateRole.isPending}
                  onChange={(e) => updateRole.mutate({ id: user.id, roleId: Number(e.target.value) })}
                  className="bg-background border border-gray-700 rounded-md px-2 py-1 text-xs text-gray-200 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                >
                  {roles?.map((role) => (
                    <option key={role.id} value={role.id}>
                      {formatRoleName(role.name)}
                    </option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-3">
                <span
                  className="inline-flex items-center gap-1.5 font-mono text-xs"
                  style={{ color: user.isActive ? "#34d399" : "#6b7280" }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: user.isActive ? "#34d399" : "#6b7280" }}
                  />
                  {user.isActive ? "Active" : "Deactivated"}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleResetPassword(user.id, user.fullName)}
                    disabled={resetPassword.isPending}
                    className="font-sans text-xs text-cyan-200 border border-cyan-400/30 rounded-md px-3 py-1.5 hover:border-cyan-300 hover:text-cyan-100 transition-colors disabled:opacity-60"
                  >
                    Reset password
                  </button>
                  {user.isActive && (
                    <button
                      onClick={() => deactivateUser.mutate(user.id)}
                      disabled={deactivateUser.isPending}
                      className="font-sans text-xs text-gray-400 border border-gray-700 rounded-md px-3 py-1.5 hover:border-red-500 hover:text-red-400 transition-colors disabled:opacity-60"
                    >
                      Deactivate
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}

          {users.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center font-mono text-xs text-gray-500">
                No users yet. Create the first one above.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
