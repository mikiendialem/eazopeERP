import { useState } from "react";
import PageHeader from "../../../components/ui/PageHeader";
import DataTable from "../../../components/ui/DataTable";
import Modal from "../../../components/ui/Modal";
import { buttonPrimary, buttonSecondary, inputClass, labelClass } from "../../../components/ui/inputStyles";
import { formatCurrency, formatDateTime, formatNumber } from "../../../lib/format";
import { useWarehouses } from "../../warehouse/hooks/useWarehouses";
import { useAdjustInventory, useInventory, useLowStock, useTransactions } from "../hooks/useInventory";
import type { InventoryRow } from "../types";

export default function InventoryPage() {
  const [warehouseId, setWarehouseId] = useState<number | undefined>(undefined);
  const [showLowStock, setShowLowStock] = useState(false);
  const [adjusting, setAdjusting] = useState<InventoryRow | null>(null);
  const [viewing, setViewing] = useState<InventoryRow | null>(null);

  const { data: warehouses } = useWarehouses();
  const { data: inventory, isLoading } = useInventory(warehouseId);
  const { data: lowStock, isLoading: lowStockLoading } = useLowStock(warehouseId);

  const rows = showLowStock ? (lowStock ?? []) : (inventory ?? []);
  const loading = showLowStock ? lowStockLoading : isLoading;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inventory control"
        title="Inventory and stock movement"
        description="Monitor stock by warehouse, lot, and item so dispatches stay aligned with the real availability of product."
        actions={
          <button
            onClick={() => setShowLowStock((v) => !v)}
            className={showLowStock ? buttonPrimary : buttonSecondary}
          >
            {showLowStock ? "Show all stock" : "Low stock only"}
          </button>
        }
      />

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
        isLoading={loading}
        rows={rows}
        rowKey={(r) => r.id}
        columns={[
          {
            key: "sku",
            header: "SKU",
            render: (r) => <span className="font-mono text-xs text-cyan-200">{r.product.sku}</span>,
          },
          { key: "name", header: "Product", render: (r) => <span className="text-slate-100">{r.product.name}</span> },
          {
            key: "warehouse",
            header: "Warehouse",
            render: (r) => <span className="text-slate-400">{r.warehouse.name}</span>,
          },
          {
            key: "quantity",
            header: "On hand",
            align: "right",
            render: (r) => (
              <span className={r.quantity <= r.product.reorderLevel ? "text-amber-300" : "text-slate-200"}>
                {formatNumber(r.quantity)}
              </span>
            ),
          },
          {
            key: "reorder",
            header: "Reorder level",
            align: "right",
            render: (r) => <span className="text-slate-500">{r.product.reorderLevel}</span>,
          },
          {
            key: "landed",
            header: "Landed cost (ETB)",
            align: "right",
            render: (r) => <span className="text-slate-300">{formatCurrency(r.landedUnitCostEtb)}</span>,
          },
          {
            key: "value",
            header: "Stock value (ETB)",
            align: "right",
            render: (r) => (
              <span className="text-slate-300">{formatCurrency(r.quantity * r.landedUnitCostEtb)}</span>
            ),
          },
          {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (r) => (
              <div className="flex items-center justify-end gap-2">
                <button onClick={() => setViewing(r)} className="text-xs text-cyan-200 hover:text-cyan-100">
                  History
                </button>
                <button onClick={() => setAdjusting(r)} className="text-xs text-amber-200 hover:text-amber-100">
                  Adjust
                </button>
              </div>
            ),
          },
        ]}
      />

      {adjusting && <AdjustModal row={adjusting} onClose={() => setAdjusting(null)} />}
      {viewing && <HistoryModal row={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}

function AdjustModal({ row, onClose }: { row: InventoryRow; onClose: () => void }) {
  const adjust = useAdjustInventory();
  const [delta, setDelta] = useState("");
  const [reason, setReason] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const quantityDelta = Number(delta);
    if (!quantityDelta || quantityDelta === 0) {
      setErrorMsg("Enter a non-zero quantity change");
      return;
    }
    if (reason.trim().length < 3) {
      setErrorMsg("Enter a reason (at least 3 characters)");
      return;
    }
    setErrorMsg(null);
    try {
      await adjust.mutateAsync({
        productId: row.productId,
        warehouseId: row.warehouseId,
        quantityDelta,
        reason: reason.trim(),
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error ?? "Couldn't adjust the stock.");
    }
  }

  return (
    <Modal title={`Adjust stock — ${row.product.name}`} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
          Current on hand: <span className="font-semibold text-white">{formatNumber(row.quantity)}</span> at{" "}
          {row.warehouse.name}
        </div>

        <div>
          <label htmlFor="delta" className={labelClass}>
            Quantity change (use negative for a reduction)
          </label>
          <input
            id="delta"
            type="number"
            value={delta}
            onChange={(e) => setDelta(e.target.value)}
            placeholder="e.g. -5 or +10"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="reason" className={labelClass}>
            Reason
          </label>
          <textarea
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="e.g. Damaged during handling"
            className={inputClass}
          />
        </div>

        {errorMsg && (
          <p role="alert" className="font-mono text-xs text-red-400 border-l-2 border-red-500 pl-3 py-1">
            {errorMsg}
          </p>
        )}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={buttonSecondary}>
            Cancel
          </button>
          <button type="submit" disabled={adjust.isPending} className={buttonPrimary}>
            {adjust.isPending ? "Adjusting…" : "Apply adjustment"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function HistoryModal({ row, onClose }: { row: InventoryRow; onClose: () => void }) {
  const { data: transactions, isLoading } = useTransactions(row.id);

  return (
    <Modal title={`Transaction history — ${row.product.name}`} onClose={onClose} wide>
      {isLoading ? (
        <p className="py-8 text-center font-mono text-xs text-slate-500">Loading history...</p>
      ) : (
        <DataTable
          rows={transactions ?? []}
          rowKey={(t) => t.id}
          columns={[
            {
              key: "type",
              header: "Type",
              render: (t) => (
                <span
                  className={`font-mono text-xs ${
                    t.type === "stock_in" ? "text-emerald-300" : t.type === "stock_out" ? "text-red-300" : "text-amber-300"
                  }`}
                >
                  {t.type.replace(/_/g, " ")}
                </span>
              ),
            },
            {
              key: "quantity",
              header: "Qty",
              align: "right",
              render: (t) => (
                <span className={t.quantity < 0 ? "text-red-300" : "text-emerald-300"}>
                  {t.quantity > 0 ? `+${t.quantity}` : t.quantity}
                </span>
              ),
            },
            {
              key: "reference",
              header: "Reference",
              render: (t) => (
                <span className="font-mono text-xs text-slate-400">
                  {t.referenceType ? `${t.referenceType} #${t.referenceId}` : "—"}
                </span>
              ),
            },
            {
              key: "reason",
              header: "Reason",
              render: (t) => <span className="text-slate-400">{t.reason ?? "—"}</span>,
            },
            {
              key: "when",
              header: "When",
              render: (t) => <span className="text-slate-500">{formatDateTime(t.createdAt)}</span>,
            },
          ]}
        />
      )}
    </Modal>
  );
}