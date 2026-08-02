import { useState } from "react";
import PageHeader from "../../../components/ui/PageHeader";
import DataTable from "../../../components/ui/DataTable";
import Modal from "../../../components/ui/Modal";
import StatusBadge from "../../../components/ui/StatusBadge";
import { buttonPrimary, buttonSecondary, inputClass, labelClass } from "../../../components/ui/inputStyles";
import { formatCurrency, formatDate, formatNumber } from "../../../lib/format";
import { useProducts } from "../../products/hooks/useProducts";
import { useCustomers } from "../../customers/hooks/useCustomers";
import { useWarehouses } from "../../warehouse/hooks/useWarehouses";
import {
  useCancelSalesOrder,
  useConfirmSalesOrder,
  useCreateQuotation,
  useGenerateInvoice,
  useSalesOrders,
} from "../hooks/useSales";
import type { SalesOrder } from "../types";

interface DraftLine {
  productId: number;
  quantity: number;
  unitPriceEtb: number;
}

export default function SalesPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<SalesOrder | null>(null);

  const { data: orders, isLoading } = useSalesOrders(statusFilter || undefined);

  const confirmOrder = useConfirmSalesOrder();
  const cancelOrder = useCancelSalesOrder();
  const generateInvoice = useGenerateInvoice();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Sales control"
        title="Sales, dispatch, and customer fulfillment"
        description="Keep the order-to-cash process visible from quotation through delivery and invoice confirmation."
        actions={
          <button onClick={() => setShowForm(true)} className={buttonPrimary}>
            New quotation
          </button>
        }
      />

      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className={`${inputClass} sm:max-w-xs`}
      >
        <option value="">All statuses</option>
        {["quotation", "confirmed", "invoiced", "closed", "cancelled"].map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <DataTable
        isLoading={isLoading}
        rows={orders ?? []}
        rowKey={(o) => o.id}
        columns={[
          {
            key: "id",
            header: "Order #",
            render: (o) => <span className="font-mono text-xs text-cyan-200">SO-{String(o.id).padStart(4, "0")}</span>,
          },
          {
            key: "customer",
            header: "Customer",
            render: (o) => <span className="text-slate-100">{o.customer.name}</span>,
          },
          {
            key: "warehouse",
            header: "Warehouse",
            render: (o) => <span className="text-slate-400">{o.warehouse.name}</span>,
          },
          {
            key: "total",
            header: "Total (ETB)",
            align: "right",
            render: (o) => <span className="text-slate-300">{formatCurrency(o.totalAmountEtb)}</span>,
          },
          {
            key: "items",
            header: "Items",
            align: "right",
            render: (o) => <span className="text-slate-400">{o.items.length}</span>,
          },
          {
            key: "created",
            header: "Created",
            render: (o) => <span className="text-slate-500">{formatDate(o.createdAt)}</span>,
          },
          { key: "status", header: "Status", render: (o) => <StatusBadge status={o.status} /> },
          {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (o) => (
              <div className="flex items-center justify-end gap-2">
                <button onClick={() => setSelected(o)} className="text-xs text-cyan-200 hover:text-cyan-100">
                  View
                </button>
                {o.status === "quotation" && (
                  <>
                    <button
                      onClick={() => confirmOrder.mutate(o.id)}
                      disabled={confirmOrder.isPending && confirmOrder.variables === o.id}
                      className="text-xs text-emerald-200 hover:text-emerald-100 disabled:opacity-50"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Cancel SO-${o.id}?`)) cancelOrder.mutate(o.id);
                      }}
                      className="text-xs text-red-300 hover:text-red-200"
                    >
                      Cancel
                    </button>
                  </>
                )}
                {o.status === "confirmed" && (
                  <button
                    onClick={() => generateInvoice.mutate({ id: o.id })}
                    disabled={generateInvoice.isPending && generateInvoice.variables?.id === o.id}
                    className="text-xs text-amber-200 hover:text-amber-100 disabled:opacity-50"
                  >
                    Generate invoice
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />

      {showForm && <CreateQuotationModal onClose={() => setShowForm(false)} />}
      {selected && <SalesOrderDetail order={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function CreateQuotationModal({ onClose }: { onClose: () => void }) {
  const { data: customers } = useCustomers();
  const { data: warehouses } = useWarehouses();
  const { data: products } = useProducts();
  const createQuotation = useCreateQuotation();

  const [customerId, setCustomerId] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [lines, setLines] = useState<DraftLine[]>([{ productId: 0, quantity: 1, unitPriceEtb: 0 }]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function updateLine(index: number, patch: Partial<DraftLine>) {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  }

  function addLine() {
    setLines((prev) => [...prev, { productId: 0, quantity: 1, unitPriceEtb: 0 }]);
  }

  function removeLine(index: number) {
    setLines((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  }

  const totalEtb = lines.reduce((sum, line) => sum + (line.quantity || 0) * (line.unitPriceEtb || 0), 0);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerId || !warehouseId) {
      setErrorMsg("Choose both a customer and a warehouse");
      return;
    }
    const validLines = lines.filter((l) => l.productId && l.quantity > 0 && l.unitPriceEtb > 0);
    if (validLines.length === 0) {
      setErrorMsg("Add at least one valid line item");
      return;
    }
    setErrorMsg(null);
    try {
      await createQuotation.mutateAsync({
        customerId: Number(customerId),
        warehouseId: Number(warehouseId),
        items: validLines.map((l) => ({
          productId: l.productId,
          quantity: l.quantity,
          unitPriceEtb: l.unitPriceEtb,
        })),
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error ?? "Couldn't create the quotation.");
    }
  }

  return (
    <Modal title="New quotation" onClose={onClose} wide>
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="customerId" className={labelClass}>
              Customer
            </label>
            <select id="customerId" value={customerId} onChange={(e) => setCustomerId(e.target.value)} className={inputClass}>
              <option value="">Choose a customer</option>
              {customers?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="warehouseId" className={labelClass}>
              Warehouse
            </label>
            <select id="warehouseId" value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className={inputClass}>
              <option value="">Choose a warehouse</option>
              {warehouses?.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <p className={`${labelClass} mb-2`}>Line items</p>
          <div className="space-y-2">
            {lines.map((line, index) => (
              <div key={index} className="grid grid-cols-[1fr_5rem_6rem_auto] gap-2">
                <select
                  value={line.productId || ""}
                  onChange={(e) => updateLine(index, { productId: Number(e.target.value) })}
                  className={inputClass}
                >
                  <option value="">Choose a product</option>
                  {products?.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku} — {p.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={line.quantity || ""}
                  onChange={(e) => updateLine(index, { quantity: Number(e.target.value) })}
                  placeholder="Qty"
                  className={inputClass}
                />
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  value={line.unitPriceEtb || ""}
                  onChange={(e) => updateLine(index, { unitPriceEtb: Number(e.target.value) })}
                  placeholder="ETB"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => removeLine(index)}
                  className="rounded-md border border-white/10 px-3 text-sm text-slate-400 hover:border-red-400/30 hover:text-red-300"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={addLine} className="mt-2 text-xs text-cyan-200 hover:text-cyan-100">
            + Add line
          </button>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Total</p>
          <p className="text-lg font-semibold text-white">{formatCurrency(totalEtb)}</p>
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
          <button type="submit" disabled={createQuotation.isPending} className={buttonPrimary}>
            {createQuotation.isPending ? "Creating…" : "Create quotation"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function SalesOrderDetail({ order, onClose }: { order: SalesOrder; onClose: () => void }) {
  const confirmOrder = useConfirmSalesOrder();
  const generateInvoice = useGenerateInvoice();

  return (
    <Modal title={`Sales order SO-${String(order.id).padStart(4, "0")}`} onClose={onClose} wide>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm text-slate-300">
              <span className="text-slate-500">Customer:</span> {order.customer.name}
            </p>
            <p className="text-sm text-slate-300">
              <span className="text-slate-500">Warehouse:</span> {order.warehouse.name}
            </p>
            {order.invoice && (
              <p className="text-sm text-slate-300">
                <span className="text-slate-500">Invoice:</span>{" "}
                <span className="font-mono text-cyan-200">{order.invoice.invoiceNumber}</span> —{" "}
                <StatusBadge status={order.invoice.status} />
              </p>
            )}
          </div>
          <StatusBadge status={order.status} />
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left py-2 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Product</th>
              <th className="text-right py-2 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Qty</th>
              <th className="text-right py-2 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Unit (ETB)</th>
              <th className="text-right py-2 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Line total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-b border-white/5 last:border-0">
                <td className="py-2 text-slate-200">{item.product.name}</td>
                <td className="py-2 text-right text-slate-300">{formatNumber(item.quantity)}</td>
                <td className="py-2 text-right text-slate-300">{formatCurrency(item.unitPriceEtb)}</td>
                <td className="py-2 text-right text-slate-300">
                  {formatCurrency(item.quantity * item.unitPriceEtb)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Total amount</p>
          <p className="text-lg font-semibold text-white">{formatCurrency(order.totalAmountEtb)}</p>
        </div>

        {order.status === "quotation" && (
          <div className="flex justify-end gap-3">
            <button
              onClick={() => confirmOrder.mutate(order.id)}
              disabled={confirmOrder.isPending}
              className={buttonPrimary}
            >
              {confirmOrder.isPending ? "Confirming…" : "Confirm order"}
            </button>
          </div>
        )}

        {order.status === "confirmed" && (
          <div className="flex justify-end gap-3">
            <button
              onClick={() => generateInvoice.mutate({ id: order.id })}
              disabled={generateInvoice.isPending}
              className={buttonPrimary}
            >
              {generateInvoice.isPending ? "Generating…" : "Generate invoice"}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}