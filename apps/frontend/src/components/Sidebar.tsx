import { NavLink } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";
import { formatRoleName } from "../features/users/utils";

const navSections = [
  {
    label: "Overview",
    links: [{ to: "/dashboard", label: "Dashboard", icon: "◈" }],
  },
  {
    label: "Operations",
    links: [
      { to: "/procurement", label: "Procurement", icon: "⇄" },
      { to: "/inventory", label: "Inventory", icon: "▤" },
      { to: "/warehouse", label: "Warehouse", icon: "▣" },
      { to: "/products", label: "Products", icon: "◉" },
    ],
  },
  {
    label: "Commerce",
    links: [
      { to: "/sales", label: "Sales", icon: "↗" },
      { to: "/customers", label: "Customers", icon: "◍" },
      { to: "/suppliers", label: "Suppliers", icon: "◈" },
    ],
  },
  {
    label: "Finance",
    links: [
      { to: "/finance", label: "Finance", icon: "₿" },
      { to: "/reports", label: "Reports", icon: "▥" },
    ],
  },
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-surface/60 backdrop-blur-xl">
      {/* Brand */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 font-mono text-sm text-cyan-200">
          E
        </span>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-cyan-200/80">
            Eazope PLC
          </p>
          <p className="text-xs text-slate-400">Import · Warehouse · Sales</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {navSections.map((section) => (
          <div key={section.label} className="mb-6">
            <p className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">
              {section.label}
            </p>
            <div className="space-y-1">
              {section.links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    [
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "border border-cyan-400/30 bg-cyan-400/10 text-cyan-100"
                        : "border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200",
                    ].join(" ")
                  }
                >
                  <span className="w-5 text-center font-mono text-sm text-cyan-300/70">
                    {link.icon}
                  </span>
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}

        {user?.role === "admin" && (
          <div className="mb-6">
            <p className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">
              Administration
            </p>
            <div className="space-y-1">
              <NavLink
                to="/admin/users"
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "border border-cyan-400/30 bg-cyan-400/10 text-cyan-100"
                      : "border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200",
                  ].join(" ")
                }
              >
                <span className="w-5 text-center font-mono text-sm text-cyan-300/70">⚙</span>
                User Management
              </NavLink>
            </div>
          </div>
        )}
      </nav>

      {/* User section */}
      <div className="border-t border-white/10 p-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">
            Signed in as
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-sm font-medium text-slate-100">{user?.fullName}</span>
            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-100">
              {user ? formatRoleName(user.role) : "User"}
            </span>
          </div>
        </div>
        <button
          onClick={logout}
          className="mt-3 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-300 transition-colors hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-200"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}