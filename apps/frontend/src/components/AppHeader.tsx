import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";
import { formatRoleName } from "../features/users/utils";

export default function AppHeader() {
  const { user, logout } = useAuth();

  const links = [
    { to: "/dashboard", label: "Overview" },
    { to: "/procurement", label: "Procurement" },
    { to: "/inventory", label: "Inventory" },
    { to: "/warehouse", label: "Warehouse" },
    { to: "/sales", label: "Sales" },
    { to: "/finance", label: "Finance" },
    { to: "/reports", label: "Reports" },
    { to: "/customers", label: "Customers" },
    { to: "/suppliers", label: "Suppliers" },
    { to: "/products", label: "Products" },
    ...(user?.role === "admin" ? [{ to: "/admin/users", label: "Users" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-surface/90 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/dashboard" className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 font-mono text-sm text-cyan-200">
              E
            </span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-cyan-200/80">
                Eazope PLC
              </p>
              <p className="text-xs text-slate-400">Import, warehouse, sales, finance</p>
            </div>
          </Link>

          <nav className="flex max-w-full gap-2 overflow-x-auto pb-1 xl:pb-0">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  [
                    "whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    isActive
                      ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-100"
                      : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:text-slate-200",
                  ].join(" ")
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Signed in as</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-sm text-slate-100">{user?.fullName}</span>
              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-100">
                {user ? formatRoleName(user.role) : "User"}
              </span>
            </div>
          </div>
          <button
            onClick={logout}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 transition-colors hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-200"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
