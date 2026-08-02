import { useState } from "react";
import PageHeader from "../../../components/ui/PageHeader";
import DataTable from "../../../components/ui/DataTable";
import { inputClass } from "../../../components/ui/inputStyles";
import { formatCurrency, formatNumber } from "../../../lib/format";
import { useInventoryValuation, usePurchaseReport, useSalesReport } from "../../finance/hooks/useFinance";
import { useWarehouses } from "../../warehouse/hooks/useWarehouses";

export default function ReportsPage() {
  const [warehouseId, setWarehouseId] = useState<number | undefined>(undefined);
  const { data: warehouses } = useWarehouses();

  const { data: salesReport, isLoading: salesLoading } = useSalesReport();
  const { data: purchaseReport, isLoading: purchaseLoading } = usePurchaseReport();
  const { data: valuation, isLoading: valuationLoading } = useInventoryValuation(warehouseId);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reporting center"
        title="Management reporting and analytics"
        description="Summarize performance across procurement, operations, sales, and finance for daily and monthly review."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <ReportCard
          label="Sales revenue (ETB)"
          value={salesLoading ? "…" : formatCurrency(salesReport?.totalRevenue)}
          detail={salesReport ? `${salesReport.orderCount} invoiced/closed orders` : "No data"}
        />
        <ReportCard
          label="Purchase spend (USD)"
          value={purchaseLoading ? "…" : formatCurrency(purchaseReport?.totalSpendUsd, "USD")}
          detail={purchaseReport ? `${purchaseReport.poCount} purchase orders` : "No data"}
        />
        <ReportCard
          label="Inventory value (ETB)"
          value={valuationLoading ? "…" : formatCurrency(valuation?.totalValueEtb)}
          detail={valuation ? `${valuation.lineCount} stock lines` : "No data"}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <select
          value={warehouseId ?? ""}
          onChange={(e) => setWarehouseId(e.target.value ? Number(e.target.value) : undefined)}
          className={`${inputClass} sm:max-w-xs`}
        >
          <option value="">All warehouses</option>
          {warehouses?.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        isLoading={valuationLoading}
        rows={valuation?.inventories ?? []}
        rowKey={(r) => r.id}
        columns={[
          {
            key: "sku",
            header: "SKU",
            render: (r) => <span className="font-mono text-xs text-cyan-200">{r.product.sku}</span>,
          },
          { key: "name", header: "Product", render: (r) => <span className="text-slate-100">{r.product.name}</span> },
          {
            key: "qty",
            header: "Qty",
            align: "right",
            render: (r) => <span className="text-slate-300">{formatNumber(r.quantity)}</span>,
          },
          {
            key: "cost",
            header: "Landed cost (ETB)",
            align: "right",
            render: (r) => <span className="text-slate-300">{formatCurrency(r.landedUnitCostEtb)}</span>,
          },
          {
            key: "value",
            header: "Value (ETB)",
            align: "right",
            render: (r) => (
              <span className="text-slate-200">{formatCurrency(r.quantity * r.landedUnitCostEtb)}</span>
            ),
          },
        ]}
      />
    </div>
  );
}

function ReportCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article className="rounded-[1.5rem] border border-white/10 bg-surface p-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">{label}</p>
      <p className="mt-4 text-2xl font-semibold text-white">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{detail}</p>
    </article>
  );
}