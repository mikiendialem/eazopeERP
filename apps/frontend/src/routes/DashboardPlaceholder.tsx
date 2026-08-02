import { Link } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAuth } from "../features/auth/AuthContext";

const demandSeries = [
  { period: "Mon", imports: 18, deliveries: 12 },
  { period: "Tue", imports: 26, deliveries: 14 },
  { period: "Wed", imports: 22, deliveries: 17 },
  { period: "Thu", imports: 31, deliveries: 20 },
  { period: "Fri", imports: 28, deliveries: 24 },
  { period: "Sat", imports: 16, deliveries: 11 },
];

const operationalCards = [
  { label: "Imports on the water", value: "4 vessels", detail: "Next arrival in 6 days" },
  { label: "Warehouses in sync", value: "92%", detail: "Cycle counts cleared this morning" },
  { label: "Open sales orders", value: "147", detail: "31 require dispatch planning" },
  { label: "Finance exceptions", value: "6", detail: "2 invoices pending approval" },
];

const quickLinks = [
  { to: "/procurement", title: "Procurement", description: "Supplier orders, landed cost, and shipment status." },
  { to: "/inventory", title: "Inventory", description: "Stock positions, lot tracking, and replenishment." },
  { to: "/sales", title: "Sales", description: "Quote-to-cash, dispatch, and customer fulfillment." },
  { to: "/finance", title: "Finance", description: "Receivables, payables, and cash visibility." },
];

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      <section className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/70 p-8 shadow-2xl shadow-cyan-950/20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(34,211,238,0.18),_transparent_36%),radial-gradient(circle_at_bottom_left,_rgba(15,23,42,0.7),_transparent_42%)]" />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-cyan-200/80">
                Operations command center
              </p>
              <h1 className="text-4xl font-semibold tracking-tight text-white md:text-5xl">
                Welcome back, {user?.fullName}.
              </h1>
              <p className="max-w-xl text-sm leading-6 text-slate-300 md:text-base">
                This control room keeps your PLC moving across procurement, imports, warehouse operations,
                sales, and finance. The next step is to wire these tiles to live backend metrics.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/sales"
                  className="rounded-full bg-cyan-300 px-4 py-2 text-sm font-medium text-slate-950 transition-colors hover:bg-cyan-200"
                >
                  Review sales pipeline
                </Link>
                <Link
                  to="/procurement"
                  className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-100 transition-colors hover:border-white/25 hover:bg-white/10"
                >
                  Check import status
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">
                Session context
              </p>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <div className="flex items-center justify-between gap-4">
                  <span>Active role</span>
                  <span className="text-white">{user?.role}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Working location</span>
                  <span className="text-white">Addis Ababa HQ</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Current cycle</span>
                  <span className="text-white">August dispatch window</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          {operationalCards.map((card) => (
            <article key={card.label} className="rounded-[1.5rem] border border-white/10 bg-surface p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">{card.label}</p>
              <p className="mt-4 text-3xl font-semibold text-white">{card.value}</p>
              <p className="mt-2 text-sm text-slate-400">{card.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <article className="rounded-[2rem] border border-white/10 bg-surface p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Flow trend</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Inbound movement versus dispatch volume</h2>
              <p className="mt-1 text-sm text-slate-400">
                A simple planning view for the week. Replace this sample series with real warehouse and sales data.
              </p>
            </div>
            <div className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-100">
              Live planning view
            </div>
          </div>

          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={demandSeries}>
                <defs>
                  <linearGradient id="importsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="deliveriesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f8fafc" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#f8fafc" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="4 4" />
                <XAxis dataKey="period" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "#0f172a",
                    border: "1px solid rgba(148,163,184,0.2)",
                    borderRadius: 16,
                    color: "#e2e8f0",
                  }}
                />
                <Area type="monotone" dataKey="imports" stroke="#22d3ee" fill="url(#importsFill)" strokeWidth={2} />
                <Area
                  type="monotone"
                  dataKey="deliveries"
                  stroke="#cbd5e1"
                  fill="url(#deliveriesFill)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <aside className="rounded-[2rem] border border-white/10 bg-surface p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Quick actions</p>
          <div className="mt-4 space-y-3">
            {quickLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="block rounded-2xl border border-white/10 bg-white/5 p-4 transition-colors hover:border-cyan-400/25 hover:bg-cyan-400/10"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-medium text-white">{item.title}</h3>
                  <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Open</span>
                </div>
                <p className="mt-2 text-sm text-slate-400">{item.description}</p>
              </Link>
            ))}
          </div>

          {/* <div className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-100/80">
              Next operational focus
            </p>
            <p className="mt-2 text-sm leading-6 text-amber-50">
              Finish wiring live data to these modules, then containerize the stack with Docker Compose so the
              backend, frontend, and database start together.
            </p>
          </div> */}
        </aside>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {quickLinks.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="rounded-[1.5rem] border border-white/10 bg-surface p-5 transition-transform hover:-translate-y-1 hover:border-cyan-400/25"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Module</p>
            <h3 className="mt-3 text-lg font-semibold text-white">{item.title}</h3>
            <p className="mt-2 text-sm text-slate-400">{item.description}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
