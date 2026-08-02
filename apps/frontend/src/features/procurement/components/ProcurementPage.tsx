import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import PageHeader from "../../../components/ui/PageHeader";
import DataTable from "../../../components/ui/DataTable";
import Modal from "../../../components/ui/Modal";
import StatusBadge from "../../../components/ui/StatusBadge";
import { buttonPrimary, buttonSecondary, buttonDanger, inputClass, labelClass } from "../../../components/ui/inputStyles";
import { formatCurrency, formatDate, formatNumber } from "../../../lib/format";
import { useProducts } from "../../products/hooks/useProducts";
import { useSuppliers } from "../../suppliers/hooks/useSuppliers";
import { useWarehouses } from "../../warehouse/hooks/useWarehouses";
import {
  useApprovePurchaseOrder,
  useCreatePurchaseOrder,
  useCreateShipment,
  useMarkPurchaseOrderSent,
  usePurchaseOrders,
  useReceiveShipment,
  useRecordCustoms,
  useRejectPurchaseOrder,
  useResubmitPurchaseOrder,
  useShipments,
  useSubmitPurchaseOrder,
  useUpdateShipmentStatus,
} from "../hooks/useProcurement";
import type { PurchaseOrder, Shipment } from "../types";

const poSchema = z.object({
  supplierId: z.coerce.number().int().positive("Choose a supplier"),
  items: z.array(
    z.object({
      productId: z.coerce.number().int().positive(),
      quantity: z.coerce.number().int().positive(),
      unitPriceUsd: z.coerce.number().positive(),
    })
  ).min(1, "Add at least one line item"),
});

type PoFormValues = z.infer<typeof poSchema>;

interface DraftLine {
  productId: number;
  quantity: number;
  unitPriceUsd: number;
}

export default function ProcurementPage() {
  const [tab, setTab] = useState<"orders" | "shipments">("orders");
  const [statusFilter, setStatusFilter] = useState("");
  const [showPoForm, setShowPoForm] = useState(false);
  const [selectedPo, setSelectedPo] = useState<PurchaseOrder | null>(null);
  const [showShipmentForm, setShowShipmentForm] = useState(false);
  const [showCustomsForm, setShowCustomsForm] = useState(false);
  const [showReceiveForm, setShowReceiveForm] = useState(false);
  const [rejecting, setRejecting] = useState<PurchaseOrder | null>(null);

  const { data: pos, isLoading: posLoading } = usePurchaseOrders(statusFilter || undefined);
  const { data: shipments, isLoading: shipmentsLoading } = useShipments();

  const submitPo = useSubmitPurchaseOrder();
  const approvePo = useApprovePurchaseOrder();
  const rejectPo = useRejectPurchaseOrder();
  const resubmitPo = useResubmitPurchaseOrder();
  const markSent = useMarkPurchaseOrderSent();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Procurement control"
        title="Procurement and import pipeline"
        description="Track supplier commitments, purchase orders, landed costs, and shipment milestones before goods reach the warehouse."
        actions={
          <button onClick={() => setShowPoForm(true)} className={buttonPrimary}>
            New purchase order
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-full border border-white/10 bg-surface p-1">
          {(["orders", "shipments"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
                tab === t ? "bg-cyan-300 text-slate-950" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {t === "orders" ? "Purchase orders" : "Shipments"}
            </button>
          ))}
        </div>

        {tab === "orders" && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`${inputClass} sm:max-w-xs`}
          >
            <option value="">All statuses</option>
            {["draft", "pending_approval", "approved", "rejected", "sent", "receiving", "closed", "cancelled"].map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        )}
      </div>

      {tab === "orders" && (
        <DataTable
          isLoading={posLoading}
          rows={pos ?? []}
          rowKey={(po) => po.id}
          columns={[
            {
              key: "id",
              header: "PO #",
              render: (po) => <span className="font-mono text-xs text-cyan-200">PO-{String(po.id).padStart(4, "0")}</span>,
            },
            {
              key: "supplier",
              header: "Supplier",
              render: (po) => <span className="text-slate-100">{po.supplier.name}</span>,
            },
            {
              key: "total",
              header: "Total (USD)",
              align: "right",
              render: (po) => <span className="text-slate-300">{formatCurrency(po.totalAmountUsd, "USD")}</span>,
            },
            {
              key: "items",
              header: "Items",
              align: "right",
              render: (po) => <span className="text-slate-400">{po.items.length}</span>,
            },
            {
              key: "created",
              header: "Created",
              render: (po) => <span className="text-slate-500">{formatDate(po.createdAt)}</span>,
            },
            { key: "status", header: "Status", render: (po) => <StatusBadge status={po.status} /> },
            {
              key: "actions",
              header: "Actions",
              align: "right",
              render: (po) => (
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => setSelectedPo(po)}
                    className="text-xs text-cyan-200 hover:text-cyan-100"
                  >
                    View
                  </button>
                  {po.status === "draft" && (
                    <button
                      onClick={() => submitPo.mutate(po.id)}
                      disabled={submitPo.isPending && submitPo.variables === po.id}
                      className="text-xs text-amber-200 hover:text-amber-100 disabled:opacity-50"
                    >
                      Submit
                    </button>
                  )}
                  {po.status === "pending_approval" && (
                    <>
                      <button
                        onClick={() => approvePo.mutate(po.id)}
                        disabled={approvePo.isPending && approvePo.variables === po.id}
                        className="text-xs text-emerald-200 hover:text-emerald-100 disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => setRejecting(po)}
                        className="text-xs text-red-300 hover:text-red-200"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {po.status === "rejected" && (
                    <button
                      onClick={() => resubmitPo.mutate(po.id)}
                      disabled={resubmitPo.isPending && resubmitPo.variables === po.id}
                      className="text-xs text-amber-200 hover:text-amber-100 disabled:opacity-50"
                    >
                      Edit & resubmit
                    </button>
                  )}
                  {po.status === "approved" && (
                    <button
                      onClick={() => {
                        if (window.confirm(`Mark PO-${po.id} as sent to supplier?`)) markSent.mutate(po.id);
                      }}
                      disabled={markSent.isPending && markSent.variables === po.id}
                      className="text-xs text-cyan-200 hover:text-cyan-100 disabled:opacity-50"
                    >
                      Mark sent
                    </button>
                  )}
                </div>
              ),
            },
          ]}
        />
      )}

      {tab === "shipments" && (
        <DataTable
          isLoading={shipmentsLoading}
          rows={shipments ?? []}
          rowKey={(s) => s.id}
          columns={[
            {
              key: "id",
              header: "Shipment #",
              render: (s) => <span className="font-mono text-xs text-cyan-200">SHP-{String(s.id).padStart(4, "0")}</span>,
            },
            {
              key: "po",
              header: "Purchase order",
              render: (s) => (
                <span className="font-mono text-xs text-slate-300">PO-{String(s.purchaseOrderId).padStart(4, "0")}</span>
              ),
            },
            {
              key: "supplier",
              header: "Supplier",
              render: (s) => <span className="text-slate-300">{s.purchaseOrder?.supplier.name ?? "—"}</span>,
            },
            { key: "container", header: "Container", render: (s) => <span className="text-slate-400">{s.containerNo ?? "—"}</span> },
            { key: "vessel", header: "Shipping line", render: (s) => <span className="text-slate-400">{s.shippingCompany ?? "—"}</span> },
            {
              key: "port",
              header: "Port of entry",
              render: (s) => <span className="text-slate-400">{s.portOfEntry ?? "—"}</span>,
            },
            {
              key: "eta",
              header: "ETA",
              render: (s) => <span className="text-slate-400">{formatDate(s.eta)}</span>,
            },
            { key: "status", header: "Status", render: (s) => <StatusBadge status={s.status} /> },
            {
              key: "actions",
              header: "Actions",
              align: "right",
              render: (s) => <ShipmentActions shipment={s} />,
            },
          ]}
        />
      )}

      {showPoForm && (
        <CreatePurchaseOrderModal onClose={() => setShowPoForm(false)} />
      )}

      {selectedPo && (
        <PurchaseOrderDetail po={selectedPo} onClose={() => setSelectedPo(null)} />
      )}

      {showShipmentForm && (
        <CreateShipmentModal onClose={() => setShowShipmentForm(false)} />
      )}

      {showCustomsForm && (
        <CustomsModal onClose={() => setShowCustomsForm(false)} />
      )}

      {showReceiveForm && (
        <ReceiveModal onClose={() => setShowReceiveForm(false)} />
      )}

      {rejecting && (
        <RejectModal po={rejecting} onClose={() => setRejecting(null)} />
      )}
    </div>
  );
}

// ── Create PO modal ──────────────────────────────
function CreatePurchaseOrderModal({ onClose }: { onClose: () => void }) {
  const { data: suppliers } = useSuppliers();
  const { data: products } = useProducts();
  const createPo = useCreatePurchaseOrder();
  const [lines, setLines] = useState<DraftLine[]>([{ productId: 0, quantity: 1, unitPriceUsd: 0 }]);
  const [supplierId, setSupplierId] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    formState: { errors },
  } = useForm<PoFormValues>({ resolver: zodResolver(poSchema) });

  function updateLine(index: number, patch: Partial<DraftLine>) {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  }

  function addLine() {
    setLines((prev) => [...prev, { productId: 0, quantity: 1, unitPriceUsd: 0 }]);
  }

  function removeLine(index: number) {
    setLines((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  }

  const totalUsd = lines.reduce((sum, line) => sum + (line.quantity || 0) * (line.unitPriceUsd || 0), 0);

  async function onSubmit() {
    if (!supplierId) {
      setErrorMsg("Choose a supplier");
      return;
    }
    const validLines = lines.filter((l) => l.productId && l.quantity > 0 && l.unitPriceUsd > 0);
    if (validLines.length === 0) {
      setErrorMsg("Add at least one valid line item");
      return;
    }
    setErrorMsg(null);
    try {
      await createPo.mutateAsync({
        supplierId: Number(supplierId),
        items: validLines.map((l) => ({
          productId: l.productId,
          quantity: l.quantity,
          unitPriceUsd: l.unitPriceUsd,
        })),
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error ?? "Couldn't create the purchase order.");
    }
  }

  return (
    <Modal title="New purchase order" onClose={onClose} wide>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="space-y-5"
      >
        <div>
          <label htmlFor="supplierId" className={labelClass}>
            Supplier
          </label>
          <select
            id="supplierId"
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            className={inputClass}
          >
            <option value="">Choose a supplier</option>
            {suppliers?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {s.country}
              </option>
            ))}
          </select>
          {errors.supplierId && <p className="mt-1 text-xs text-red-400">{errors.supplierId.message}</p>}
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
                  value={line.unitPriceUsd || ""}
                  onChange={(e) => updateLine(index, { unitPriceUsd: Number(e.target.value) })}
                  placeholder="USD"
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
          <button
            type="button"
            onClick={addLine}
            className="mt-2 text-xs text-cyan-200 hover:text-cyan-100"
          >
            + Add line
          </button>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Total</p>
          <p className="text-lg font-semibold text-white">{formatCurrency(totalUsd, "USD")}</p>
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
          <button type="submit" disabled={createPo.isPending} className={buttonPrimary}>
            {createPo.isPending ? "Creating…" : "Create draft"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── PO detail modal ──────────────────────────────
function PurchaseOrderDetail({ po, onClose }: { po: PurchaseOrder; onClose: () => void }) {
  const createShipment = useCreateShipment();
  const markSent = useMarkPurchaseOrderSent();
  const [showShipmentForm, setShowShipmentForm] = useState(false);

  return (
    <Modal title={`Purchase order PO-${String(po.id).padStart(4, "0")}`} onClose={onClose} wide>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm text-slate-300">
              <span className="text-slate-500">Supplier:</span> {po.supplier.name}
            </p>
            <p className="text-sm text-slate-300">
              <span className="text-slate-500">Exchange rate:</span> {formatCurrency(po.exchangeRateUsed)} / USD
            </p>
            {po.rejectionReason && (
              <p className="rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2 text-xs text-red-200">
                Rejection reason: {po.rejectionReason}
              </p>
            )}
          </div>
          <StatusBadge status={po.status} />
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left py-2 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Product</th>
              <th className="text-right py-2 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Qty</th>
              <th className="text-right py-2 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Unit (USD)</th>
              <th className="text-right py-2 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Line total</th>
            </tr>
          </thead>
          <tbody>
            {po.items.map((item) => (
              <tr key={item.id} className="border-b border-white/5 last:border-0">
                <td className="py-2 text-slate-200">{item.product.name}</td>
                <td className="py-2 text-right text-slate-300">{formatNumber(item.quantity)}</td>
                <td className="py-2 text-right text-slate-300">{formatCurrency(item.unitPriceUsd, "USD")}</td>
                <td className="py-2 text-right text-slate-300">
                  {formatCurrency(item.quantity * item.unitPriceUsd, "USD")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">Total amount</p>
          <p className="text-lg font-semibold text-white">{formatCurrency(po.totalAmountUsd, "USD")}</p>
        </div>

        {!po.shipment && po.status === "approved" && !showShipmentForm && (
          <div className="flex justify-end">
            <button
              onClick={() => {
                markSent.mutate(po.id);
                setShowShipmentForm(true);
              }}
              disabled={markSent.isPending}
              className={buttonPrimary}
            >
              Mark sent & create shipment
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

// ── Shipment actions (status progression + links) ─
function ShipmentActions({ shipment }: { shipment: Shipment }) {
  const updateStatus = useUpdateShipmentStatus();
  const [showCustoms, setShowCustoms] = useState(false);
  const [showReceive, setShowReceive] = useState(false);

  const isPendingFor = (status: string) => updateStatus.isPending && updateStatus.variables?.id === shipment.id && updateStatus.variables?.status === status;

  return (
    <div className="flex items-center justify-end gap-2">
      {shipment.status === "awaiting_dispatch" && (
        <button
          onClick={() => updateStatus.mutate({ id: shipment.id, status: "in_transit" })}
          disabled={isPendingFor("in_transit")}
          className="text-xs text-cyan-200 hover:text-cyan-100 disabled:opacity-50"
        >
          Start transit
        </button>
      )}
      {shipment.status === "in_transit" && (
        <button
          onClick={() => updateStatus.mutate({ id: shipment.id, status: "arrived_port" })}
          disabled={isPendingFor("arrived_port")}
          className="text-xs text-cyan-200 hover:text-cyan-100 disabled:opacity-50"
        >
          Arrived at port
        </button>
      )}
      {shipment.status === "arrived_port" && (
        <button onClick={() => setShowCustoms(true)} className="text-xs text-amber-200 hover:text-amber-100">
          Record customs
        </button>
      )}
      {shipment.status === "cleared" && (
        <button onClick={() => setShowReceive(true)} className="text-xs text-emerald-200 hover:text-emerald-100">
          Receive stock
        </button>
      )}
      {showCustoms && <CustomsModal shipment={shipment} onClose={() => setShowCustoms(false)} />}
      {showReceive && <ReceiveModal shipment={shipment} onClose={() => setShowReceive(false)} />}
    </div>
  );
}

// ── Customs modal ────────────────────────────────
function CustomsModal({ shipment, onClose }: { shipment?: Shipment; onClose: () => void }) {
  const { data: shipments } = useShipments();
  const recordCustoms = useRecordCustoms();
  const selected = shipment ?? shipments?.find((s) => s.status === "arrived_port");

  const [shipmentId, setShipmentId] = useState(shipment?.id?.toString() ?? "");
  const [importTaxEtb, setImportTaxEtb] = useState("");
  const [additionalCostsEtb, setAdditionalCostsEtb] = useState("");
  const [documentsRef, setDocumentsRef] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!shipment && shipments && shipments.length > 0 && !shipmentId) {
      setShipmentId(String(shipments[0].id));
    }
  }, [shipment, shipments, shipmentId]);

  const available = shipments?.filter((s) => s.status === "arrived_port") ?? [];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!shipmentId) {
      setErrorMsg("Choose a shipment");
      return;
    }
    if (!importTaxEtb && !additionalCostsEtb) {
      setErrorMsg("Enter at least one customs cost");
      return;
    }
    setErrorMsg(null);
    try {
      await recordCustoms.mutateAsync({
        shipmentId: Number(shipmentId),
        importTaxEtb: Number(importTaxEtb) || 0,
        additionalCostsEtb: Number(additionalCostsEtb) || 0,
        documentsRef: documentsRef || undefined,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error ?? "Couldn't record customs clearance.");
    }
  }

  return (
    <Modal title="Record customs clearance" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        {!shipment && (
          <div>
            <label htmlFor="shipmentId" className={labelClass}>
              Shipment
            </label>
            <select id="shipmentId" value={shipmentId} onChange={(e) => setShipmentId(e.target.value)} className={inputClass}>
              <option value="">Choose a shipment</option>
              {available.map((s) => (
                <option key={s.id} value={s.id}>
                  SHP-{String(s.id).padStart(4, "0")}
                </option>
              ))}
            </select>
          </div>
        )}

        {selected && (
          <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
            Clearing shipment SHP-{String(selected.id).padStart(4, "0")}
          </div>
        )}

        <div>
          <label htmlFor="importTaxEtb" className={labelClass}>
            Import tax (ETB)
          </label>
          <input
            id="importTaxEtb"
            type="number"
            step="0.01"
            min="0"
            value={importTaxEtb}
            onChange={(e) => setImportTaxEtb(e.target.value)}
            placeholder="0.00"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="additionalCostsEtb" className={labelClass}>
            Additional costs (ETB)
          </label>
          <input
            id="additionalCostsEtb"
            type="number"
            step="0.01"
            min="0"
            value={additionalCostsEtb}
            onChange={(e) => setAdditionalCostsEtb(e.target.value)}
            placeholder="0.00"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="documentsRef" className={labelClass}>
            Documents reference
          </label>
          <input
            id="documentsRef"
            value={documentsRef}
            onChange={(e) => setDocumentsRef(e.target.value)}
            placeholder="e.g. BOL-2026-00123"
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
          <button type="submit" disabled={recordCustoms.isPending} className={buttonPrimary}>
            {recordCustoms.isPending ? "Saving…" : "Clear shipment"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Receive modal ────────────────────────────────
function ReceiveModal({ shipment, onClose }: { shipment?: Shipment; onClose: () => void }) {
  const { data: shipments } = useShipments();
  const { data: warehouses } = useWarehouses();
  const receiveShipment = useReceiveShipment();

  const [shipmentId, setShipmentId] = useState(shipment?.id?.toString() ?? "");
  const [warehouseId, setWarehouseId] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const clearedShipments = shipments?.filter((s) => s.status === "cleared") ?? [];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!shipmentId || !warehouseId) {
      setErrorMsg("Choose both a shipment and a warehouse");
      return;
    }
    setErrorMsg(null);
    try {
      await receiveShipment.mutateAsync({
        shipmentId: Number(shipmentId),
        warehouseId: Number(warehouseId),
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error ?? "Couldn't receive the stock.");
    }
  }

  return (
    <Modal title="Receive stock into warehouse" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="shipmentId" className={labelClass}>
            Shipment
          </label>
          <select id="shipmentId" value={shipmentId} onChange={(e) => setShipmentId(e.target.value)} className={inputClass}>
            <option value="">Choose a cleared shipment</option>
            {clearedShipments.map((s) => (
              <option key={s.id} value={s.id}>
                SHP-{String(s.id).padStart(4, "0")}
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

        {errorMsg && (
          <p role="alert" className="font-mono text-xs text-red-400 border-l-2 border-red-500 pl-3 py-1">
            {errorMsg}
          </p>
        )}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={buttonSecondary}>
            Cancel
          </button>
          <button type="submit" disabled={receiveShipment.isPending} className={buttonPrimary}>
            {receiveShipment.isPending ? "Receiving…" : "Receive stock"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Reject modal ─────────────────────────────────
function RejectModal({ po, onClose }: { po: PurchaseOrder; onClose: () => void }) {
  const rejectPo = useRejectPurchaseOrder();
  const [reason, setReason] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (reason.trim().length < 3) {
      setErrorMsg("Enter a reason (at least 3 characters)");
      return;
    }
    setErrorMsg(null);
    try {
      await rejectPo.mutateAsync({ id: po.id, reason: reason.trim() });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error ?? "Couldn't reject the purchase order.");
    }
  }

  return (
    <Modal title={`Reject PO-${String(po.id).padStart(4, "0")}`} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="reason" className={labelClass}>
            Reason
          </label>
          <textarea
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Why is this being rejected?"
            className={inputClass}
          />
          {errorMsg && (
            <p role="alert" className="mt-1 font-mono text-xs text-red-400">
              {errorMsg}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={buttonSecondary}>
            Cancel
          </button>
          <button type="submit" disabled={rejectPo.isPending} className={buttonDanger}>
            {rejectPo.isPending ? "Rejecting…" : "Reject"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Re-export for import simplicity (CreateShipmentModal placeholder) ──
function CreateShipmentModal({ onClose }: { onClose: () => void }) {
  const { data: pos } = usePurchaseOrders("approved");
  const createShipment = useCreateShipment();
  const markSent = useMarkPurchaseOrderSent();

  const [purchaseOrderId, setPurchaseOrderId] = useState("");
  const [containerNo, setContainerNo] = useState("");
  const [billOfLading, setBillOfLading] = useState("");
  const [shippingCompany, setShippingCompany] = useState("");
  const [portOfEntry, setPortOfEntry] = useState("");
  const [eta, setEta] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const approvedPos = pos?.filter((p) => !p.shipment) ?? [];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!purchaseOrderId) {
      setErrorMsg("Choose a purchase order");
      return;
    }
    setErrorMsg(null);
    try {
      const poId = Number(purchaseOrderId);
      await markSent.mutateAsync(poId);
      await createShipment.mutateAsync({
        purchaseOrderId: poId,
        containerNo: containerNo || undefined,
        billOfLading: billOfLading || undefined,
        shippingCompany: shippingCompany || undefined,
        portOfEntry: portOfEntry || undefined,
        eta: eta || undefined,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error ?? "Couldn't create the shipment.");
    }
  }

  return (
    <Modal title="Create shipment" onClose={onClose} wide>
      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="purchaseOrderId" className={labelClass}>
            Purchase order
          </label>
          <select
            id="purchaseOrderId"
            value={purchaseOrderId}
            onChange={(e) => setPurchaseOrderId(e.target.value)}
            className={inputClass}
          >
            <option value="">Choose an approved PO</option>
            {approvedPos.map((p) => (
              <option key={p.id} value={p.id}>
                PO-{String(p.id).padStart(4, "0")} — {p.supplier.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="containerNo" className={labelClass}>
            Container no.
          </label>
          <input id="containerNo" value={containerNo} onChange={(e) => setContainerNo(e.target.value)} placeholder="MSKU-1234567" className={inputClass} />
        </div>

        <div>
          <label htmlFor="billOfLading" className={labelClass}>
            Bill of lading
          </label>
          <input id="billOfLading" value={billOfLading} onChange={(e) => setBillOfLading(e.target.value)} placeholder="BOL-2026-00123" className={inputClass} />
        </div>

        <div>
          <label htmlFor="shippingCompany" className={labelClass}>
            Shipping line
          </label>
          <input id="shippingCompany" value={shippingCompany} onChange={(e) => setShippingCompany(e.target.value)} placeholder="e.g. Maersk" className={inputClass} />
        </div>

        <div>
          <label htmlFor="portOfEntry" className={labelClass}>
            Port of entry
          </label>
          <input id="portOfEntry" value={portOfEntry} onChange={(e) => setPortOfEntry(e.target.value)} placeholder="e.g. Djibouti" className={inputClass} />
        </div>

        <div>
          <label htmlFor="eta" className={labelClass}>
            ETA
          </label>
          <input id="eta" type="date" value={eta} onChange={(e) => setEta(e.target.value)} className={inputClass} />
        </div>

        {errorMsg && (
          <p role="alert" className="font-mono text-xs text-red-400 border-l-2 border-red-500 pl-3 py-1 sm:col-span-2">
            {errorMsg}
          </p>
        )}

        <div className="flex justify-end gap-3 sm:col-span-2">
          <button type="button" onClick={onClose} className={buttonSecondary}>
            Cancel
          </button>
          <button type="submit" disabled={createShipment.isPending} className={buttonPrimary}>
            {createShipment.isPending ? "Creating…" : "Create shipment"}
          </button>
        </div>
      </form>
    </Modal>
  );
}