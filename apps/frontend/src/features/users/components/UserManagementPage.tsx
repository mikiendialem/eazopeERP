import { useState } from "react";
import { useUsers } from "../hooks/useUsers";
import CreateUserForm from "./CreateUserForm";
import UsersTable from "./UsersTable";

export default function UserManagementPage() {
  const { data: users, isLoading, isError } = useUsers();
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-surface p-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Administration</p>
          <h1 className="text-3xl font-semibold text-white">User management</h1>
          <p className="text-sm leading-6 text-slate-400">
            Create accounts, assign roles, and deactivate access when a staff member changes duties.
          </p>
        </div>

        <button
          onClick={() => setShowForm((v) => !v)}
          className="rounded-full bg-cyan-300 px-4 py-2 text-sm font-medium text-slate-950 transition-colors hover:bg-cyan-200"
        >
          {showForm ? "Close form" : "New user"}
        </button>
      </div>

      {showForm && (
        <div>
          <CreateUserForm onCreated={() => setShowForm(false)} />
        </div>
      )}

      {isLoading && <p className="font-mono text-xs text-slate-500">Loading users...</p>}
      {isError && <p className="font-mono text-xs text-red-400">Couldn't load users. Refresh to try again.</p>}
      {users && <UsersTable users={users} />}
    </div>
  );
}
