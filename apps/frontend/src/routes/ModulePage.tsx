import { Link, useLocation } from "react-router-dom";

const moduleContent: Record<
  string,
  {
    eyebrow: string;
    title: string;
    description: string;
    owner: string;
    stats: { label: string; value: string; note: string }[];
    focus: string[];
  }
> = {
  "/procurement": {
    eyebrow: "Procurement control",
    title: "Procurement and import pipeline",
    description:
      "Track supplier commitments, purchase orders, landed costs, and shipment milestones before goods reach the warehouse.",
    owner: "Procurement officer",
    stats: [
      { label: "Open POs", value: "18", note: "4 waiting for approval" },
      { label: "Containers in transit", value: "4", note: "2 due within 7 days" },
      { label: "Landed cost variance", value: "1.8%", note: "Within tolerance" },
    ],
    focus: ["Supplier follow-up", "Shipment ETD updates", "Customs and clearance milestones"],
  },
  "/inventory": {
    eyebrow: "Inventory control",
    title: "Inventory and stock movement",
    description:
      "Monitor stock by warehouse, lot, and item so dispatches stay aligned with the real availability of product.",
    owner: "Warehouse officer",
    stats: [
      { label: "Available SKUs", value: "126", note: "18 below reorder point" },
      { label: "Cycle count accuracy", value: "98.4%", note: "Current month" },
      { label: "Reserved stock", value: "31 tons", note: "Allocated to sales orders" },
    ],
    focus: ["Reorder alerts", "Batch traceability", "Warehouse transfers"],
  },
  "/sales": {
    eyebrow: "Sales control",
    title: "Sales, dispatch, and customer fulfillment",
    description:
      "Keep the order-to-cash process visible from quotation through delivery and invoice confirmation.",
    owner: "Sales officer",
    stats: [
      { label: "Open orders", value: "147", note: "31 ready for dispatch" },
      { label: "Shipped today", value: "23", note: "8 awaiting proof of delivery" },
      { label: "Monthly revenue", value: "ETB 18.2M", note: "9% above target" },
    ],
    focus: ["Customer order queue", "Dispatch confirmations", "Credit limits and hold checks"],
  },
  "/finance": {
    eyebrow: "Finance control",
    title: "Finance and cash visibility",
    description:
      "Review receivables, payables, invoice exceptions, and cash position without leaving the ERP.",
    owner: "Finance officer",
    stats: [
      { label: "Receivables overdue", value: "ETB 2.1M", note: "Down from last week" },
      { label: "Unpaid supplier bills", value: "ETB 4.8M", note: "3 invoices pending approval" },
      { label: "Cash on hand", value: "ETB 9.3M", note: "Projected 14 days coverage" },
    ],
    focus: ["Invoice approvals", "Collections follow-up", "Bank reconciliation"],
  },
  "/reports": {
    eyebrow: "Reporting center",
    title: "Management reporting and analytics",
    description:
      "Summarize performance across procurement, operations, sales, and finance for daily and monthly review.",
    owner: "Management",
    stats: [
      { label: "Executive reports", value: "12", note: "Scheduled monthly" },
      { label: "Operational KPIs", value: "28", note: "Updated daily" },
      { label: "Exceptions flagged", value: "6", note: "Require review" },
    ],
    focus: ["Margin analysis", "Stock aging", "Order cycle times"],
  },
  "/warehouse": {
    eyebrow: "Warehouse control",
    title: "Warehouse execution",
    description:
      "Coordinate receiving, putaway, picking, and dispatch with a single live warehouse picture.",
    owner: "Warehouse supervisor",
    stats: [
      { label: "Receiving queue", value: "7", note: "3 trucks on site" },
      { label: "Picking orders", value: "22", note: "11 due today" },
      { label: "Dispatch accuracy", value: "99.1%", note: "This week" },
    ],
    focus: ["Dock scheduling", "Pick list validation", "Loading bay readiness"],
  },
  "/customers": {
    eyebrow: "Customer master data",
    title: "Customers and account visibility",
    description:
      "Keep customer records, credit settings, and account performance in one place for the sales team.",
    owner: "Sales admin",
    stats: [
      { label: "Active customers", value: "84", note: "17 new this quarter" },
      { label: "Credit hold cases", value: "5", note: "Finance review needed" },
      { label: "Top account share", value: "31%", note: "Largest customer group" },
    ],
    focus: ["Credit settings", "Account performance", "Contact ownership"],
  },
  "/suppliers": {
    eyebrow: "Supplier master data",
    title: "Suppliers and procurement partners",
    description:
      "Track supplier terms, reliability, and compliance information alongside the procurement workflow.",
    owner: "Procurement manager",
    stats: [
      { label: "Approved suppliers", value: "26", note: "7 active import partners" },
      { label: "On-time delivery", value: "93%", note: "Last 90 days" },
      { label: "Compliance gaps", value: "2", note: "Insurance docs pending" },
    ],
    focus: ["Vendor scorecards", "Import documents", "Payment terms"],
  },
  "/products": {
    eyebrow: "Product catalog",
    title: "Products, packaging, and item setup",
    description:
      "Manage product master data, packaging units, and stockable items used across procurement and sales.",
    owner: "Operations admin",
    stats: [
      { label: "Catalog items", value: "126", note: "8 pending review" },
      { label: "Pack sizes", value: "14", note: "Standardized across sales" },
      { label: "Pricing updates", value: "3", note: "Scheduled this week" },
    ],
    focus: ["SKU governance", "Pricing maintenance", "Packaging standards"],
  },
};

const fallbackContent = {
  eyebrow: "Module workspace",
  title: "Operations workspace",
  description: "Choose a module from the navigation bar to continue.",
  owner: "Team",
  stats: [],
  focus: ["Navigate to a business module", "Review live ERP data", "Connect the API to real records"],
};

export default function ModulePage() {
  const { pathname } = useLocation();
  const content = moduleContent[pathname] ?? fallbackContent;

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-surface p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">{content.eyebrow}</p>
        <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl font-semibold text-white">{content.title}</h1>
            <p className="text-sm leading-6 text-slate-400">{content.description}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Module owner</p>
            <p className="mt-1 text-sm text-white">{content.owner}</p>
          </div>
        </div>
      </section>

      {content.stats.length > 0 && (
        <section className="grid gap-4 md:grid-cols-3">
          {content.stats.map((stat) => (
            <article key={stat.label} className="rounded-[1.5rem] border border-white/10 bg-surface p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">{stat.label}</p>
              <p className="mt-4 text-3xl font-semibold text-white">{stat.value}</p>
              <p className="mt-2 text-sm text-slate-400">{stat.note}</p>
            </article>
          ))}
        </section>
      )}

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <article className="rounded-[2rem] border border-white/10 bg-surface p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Work queue</p>
          <ul className="mt-4 space-y-3">
            {content.focus.map((item) => (
              <li key={item} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
                {item}
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-[2rem] border border-white/10 bg-surface p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Build status</p>
          <div className="mt-4 space-y-4 text-sm text-slate-300">
            <p>
              This page is a reusable business workspace. Wire it to the relevant backend endpoints next, then
              replace the sample cards with live tables and forms.
            </p>
            <p>
              If you want to move faster, keep the route structure and swap the sample content one module at a time.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/dashboard"
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition-colors hover:border-cyan-400/25 hover:bg-cyan-400/10"
            >
              Back to dashboard
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}