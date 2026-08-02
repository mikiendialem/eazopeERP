import { titleCase } from "../../lib/format";

const toneMap: Record<string, string> = {
  // positive / complete
  approved: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  active: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  delivered: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  cleared: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  closed: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  paid: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  confirmed: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  invoiced: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",

  // in progress
  sent: "border-cyan-400/30 bg-cyan-400/10 text-cyan-100",
  receiving: "border-cyan-400/30 bg-cyan-400/10 text-cyan-100",
  in_transit: "border-cyan-400/30 bg-cyan-400/10 text-cyan-100",
  arrived_port: "border-cyan-400/30 bg-cyan-400/10 text-cyan-100",
  awaiting_dispatch: "border-cyan-400/30 bg-cyan-400/10 text-cyan-100",
  partial: "border-cyan-400/30 bg-cyan-400/10 text-cyan-100",
  pending_approval: "border-amber-400/30 bg-amber-400/10 text-amber-100",
  under_review: "border-amber-400/30 bg-amber-400/10 text-amber-100",
  quotation: "border-amber-400/30 bg-amber-400/10 text-amber-100",
  draft: "border-amber-400/30 bg-amber-400/10 text-amber-100",

  // problem
  rejected: "border-red-400/30 bg-red-400/10 text-red-200",
  cancelled: "border-red-400/30 bg-red-400/10 text-red-200",
  held: "border-red-400/30 bg-red-400/10 text-red-200",
  overdue: "border-red-400/30 bg-red-400/10 text-red-200",

  // neutral
  unpaid: "border-white/10 bg-white/5 text-slate-200",
};

export default function StatusBadge({ status }: { status: string }) {
  const tone = toneMap[status] ?? "border-white/10 bg-white/5 text-slate-200";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.15em] ${tone}`}
    >
      {titleCase(status)}
    </span>
  );
}