import { useState } from "react";
import PageHeader from "../../../components/ui/PageHeader";
import Modal from "../../../components/ui/Modal";
import { buttonPrimary, buttonSecondary, inputClass, labelClass } from "../../../components/ui/inputStyles";
import { formatCurrency } from "../../../lib/format";
import { useFinancialSummary, useRecordCustomerPayment, useRecordSupplierPayment, useCreateExpense } from "../hooks/useFinance";
import { useSalesOrders } from "../../sales/hooks/useSales";
import { usePurchaseOrders } from "../../procurement/hooks/useProcurement";

export default function FinancePage() {
  const { data: summary, isLoading } = useFinancialSummary();
  const [showCustomerPayment, setShowCustomerPayment] = useState(false);
  const [showSupplierPayment, setShowSupplierPayment] = useState(false);
  const [showExpense, setShowExpense] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Finance control"
        title="Finance and cash visibility"
        description="Review receivables, payables, invoice exceptions, and cash position without leaving the ERP."
        actions={
          <>
            <button onClick={() => setShowCustomerPayment(true)} className={buttonSecondary}>
              Record customer payment
            </button>
            <button onClick={() => setShowSupplierPayment(true)} className={buttonSecondary}>
              Pay supplier
            </button>
            <button onClick={() => setShowExpense(true)} className={buttonPrimary}>
              Add expense
            </button>
          </>
        }
      />

      {isLoading ? (
        <p className="py-8 text-center font-mono text-xs text-slate-500">Loading financial summary...</p>
      ) : summary ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="Cash received (ETB)" value={formatCurrency(summary.totalReceivedEtb)} tone="emerald" />
          <SummaryCard label="Paid to suppliers (USD)" value={formatCurrency(summary.totalPaidToSuppliersUsd, "USD")} tone="cyan" />
          <SummaryCard label="Expenses (ETB)" value={formatCurrency(summary.totalExpensesEtb)} tone="amber" />
          <SummaryCard label="Outstanding receivables (ETB)" value={formatCurrency(summary.outstandingReceivablesEtb)} tone="red" />
        </div>
      ) : null}

      {showCustomerPayment && <CustomerPaymentModal onClose={() => setShowCustomerPayment(false)} />}
      {showSupplierPayment && <SupplierPaymentModal onClose={() => setShowSupplierPayment(false)} />}
      {showExpense && <ExpenseModal onClose={() => setShowExpense(false)} />}
    </div>
  );
}

function SummaryCard({ label, value, tone }: { label: string; value: string; tone: "emerald" | "cyan" | "amber" | "red" }) {
  const toneClass = {
    emerald: "text-emerald-300",
    cyan: "text-cyan-200",
    amber: "text-amber-300",
    red: "text-red-300",
  }[tone];

  return (
    <article className="rounded-[1.5rem] border border-white/10 bg-surface p-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">{label}</p>
      <p className={`mt-4 text-2xl font-semibold ${toneClass}`}>{value}</p>
    </article>
  );
}

function CustomerPaymentModal({ onClose }: { onClose: () => void }) {
  const { data: orders } = useSalesOrders("invoiced");
  const recordPayment = useRecordCustomerPayment();
  const [invoiceId, setInvoiceId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("");
  const [reference, setReference] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const invoicedOrders = orders?.filter((o) => o.invoice) ?? [];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!invoiceId || !amount || Number(amount) <= 0) {
      setErrorMsg("Choose an invoice and enter a positive amount");
      return;
    }
    setErrorMsg(null);
    try {
      await recordPayment.mutateAsync({
        invoiceId: Number(invoiceId),
        amount: Number(amount),
        method: method || undefined,
        reference: reference || undefined,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error ?? "Couldn't record the payment.");
    }
  }

  return (
    <Modal title="Record customer payment" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="invoiceId" className={labelClass}>
            Invoice
          </label>
          <select id="invoiceId" value={invoiceId} onChange={(e) => setInvoiceId(e.target.value)} className={inputClass}>
            <option value="">Choose an invoice</option>
            {invoicedOrders.map((o) => (
              <option key={o.invoice!.id} value={o.invoice!.id}>
                {o.invoice!.invoiceNumber} — {formatCurrency(o.invoice!.totalAmountEtb)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="amount" className={labelClass}>
            Amount (ETB)
          </label>
          <input id="amount" type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className={inputClass} />
        </div>

        <div>
          <label htmlFor="method" className={labelClass}>
            Method
          </label>
          <input id="method" value={method} onChange={(e) => setMethod(e.target.value)} placeholder="e.g. Bank transfer" className={inputClass} />
        </div>

        <div>
          <label htmlFor="reference" className={labelClass}>
            Reference
          </label>
          <input id="reference" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="e.g. TXN-12345" className={inputClass} />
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
          <button type="submit" disabled={recordPayment.isPending} className={buttonPrimary}>
            {recordPayment.isPending ? "Recording…" : "Record payment"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function SupplierPaymentModal({ onClose }: { onClose: () => void }) {
  const { data: pos } = usePurchaseOrders();
  const recordPayment = useRecordSupplierPayment();
  const [purchaseOrderId, setPurchaseOrderId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("");
  const [reference, setReference] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const payablePos = pos?.filter((p) => ["approved", "sent", "receiving", "closed"].includes(p.status)) ?? [];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!purchaseOrderId || !amount || Number(amount) <= 0) {
      setErrorMsg("Choose a purchase order and enter a positive amount");
      return;
    }
    setErrorMsg(null);
    try {
      await recordPayment.mutateAsync({
        purchaseOrderId: Number(purchaseOrderId),
        amount: Number(amount),
        method: method || undefined,
        reference: reference || undefined,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error ?? "Couldn't record the payment.");
    }
  }

  return (
    <Modal title="Pay supplier" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="purchaseOrderId" className={labelClass}>
            Purchase order
          </label>
          <select id="purchaseOrderId" value={purchaseOrderId} onChange={(e) => setPurchaseOrderId(e.target.value)} className={inputClass}>
            <option value="">Choose a PO</option>
            {payablePos.map((p) => (
              <option key={p.id} value={p.id}>
                PO-{String(p.id).padStart(4, "0")} — {p.supplier.name} ({formatCurrency(p.totalAmountUsd, "USD")})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="amount" className={labelClass}>
            Amount (USD)
          </label>
          <input id="amount" type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className={inputClass} />
        </div>

        <div>
          <label htmlFor="method" className={labelClass}>
            Method
          </label>
          <input id="method" value={method} onChange={(e) => setMethod(e.target.value)} placeholder="e.g. Wire transfer" className={inputClass} />
        </div>

        <div>
          <label htmlFor="reference" className={labelClass}>
            Reference
          </label>
          <input id="reference" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="e.g. SWIFT-98765" className={inputClass} />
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
          <button type="submit" disabled={recordPayment.isPending} className={buttonPrimary}>
            {recordPayment.isPending ? "Recording…" : "Record payment"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ExpenseModal({ onClose }: { onClose: () => void }) {
  const createExpense = useCreateExpense();
  const [category, setCategory] = useState("");
  const [amountEtb, setAmountEtb] = useState("");
  const [description, setDescription] = useState("");
  const [incurredAt, setIncurredAt] = useState(new Date().toISOString().slice(0, 10));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!category.trim() || !amountEtb || Number(amountEtb) <= 0) {
      setErrorMsg("Enter a category and a positive amount");
      return;
    }
    setErrorMsg(null);
    try {
      await createExpense.mutateAsync({
        category: category.trim(),
        amountEtb: Number(amountEtb),
        description: description || undefined,
        incurredAt: new Date(incurredAt).toISOString(),
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error ?? "Couldn't create the expense.");
    }
  }

  return (
    <Modal title="Add expense" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="category" className={labelClass}>
            Category
          </label>
          <input id="category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Rent, Utilities" className={inputClass} />
        </div>

        <div>
          <label htmlFor="amountEtb" className={labelClass}>
            Amount (ETB)
          </label>
          <input id="amountEtb" type="number" step="0.01" min="0" value={amountEtb} onChange={(e) => setAmountEtb(e.target.value)} placeholder="0.00" className={inputClass} />
        </div>

        <div>
          <label htmlFor="incurredAt" className={labelClass}>
            Date
          </label>
          <input id="incurredAt" type="date" value={incurredAt} onChange={(e) => setIncurredAt(e.target.value)} className={inputClass} />
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>
            Description
          </label>
          <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Optional details" className={inputClass} />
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
          <button type="submit" disabled={createExpense.isPending} className={buttonPrimary}>
            {createExpense.isPending ? "Saving…" : "Add expense"}
          </button>
        </div>
      </form>
    </Modal>
  );
}