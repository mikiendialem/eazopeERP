import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import PageHeader from "../../../components/ui/PageHeader";
import DataTable from "../../../components/ui/DataTable";
import Modal from "../../../components/ui/Modal";
import StatusBadge from "../../../components/ui/StatusBadge";
import { buttonPrimary, buttonSecondary, inputClass, labelClass } from "../../../components/ui/inputStyles";
import { formatDate } from "../../../lib/format";
import { useArchiveSupplier, useCreateSupplier, useSuppliers, useUpdateSupplier } from "../hooks/useSuppliers";
import type { Supplier } from "../types";

const supplierSchema = z.object({
  name: z.string().min(2, "Enter a supplier name"),
  country: z.string().min(2, "Enter a country"),
  contactEmail: z.string().email("Enter a valid email").optional().or(z.literal("")),
  contactPhone: z.string().optional(),
  paymentTerms: z.string().optional(),
});

type SupplierFormValues = z.infer<typeof supplierSchema>;

export default function SuppliersPage() {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);

  const { data: suppliers, isLoading } = useSuppliers(search || undefined);
  const createSupplier = useCreateSupplier();
  const updateSupplier = useUpdateSupplier();
  const archiveSupplier = useArchiveSupplier();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SupplierFormValues>({ resolver: zodResolver(supplierSchema) });

  function openCreate() {
    setEditing(null);
    reset({ name: "", country: "", contactEmail: "", contactPhone: "", paymentTerms: "" });
    setShowForm(true);
  }

  function openEdit(supplier: Supplier) {
    setEditing(supplier);
    reset({
      name: supplier.name,
      country: supplier.country,
      contactEmail: supplier.contactEmail ?? "",
      contactPhone: supplier.contactPhone ?? "",
      paymentTerms: supplier.paymentTerms ?? "",
    });
    setShowForm(true);
  }

  async function onSubmit(values: SupplierFormValues) {
    const payload = {
      name: values.name,
      country: values.country,
      contactEmail: values.contactEmail || undefined,
      contactPhone: values.contactPhone || undefined,
      paymentTerms: values.paymentTerms || undefined,
    };
    if (editing) {
      await updateSupplier.mutateAsync({ id: editing.id, input: payload });
    } else {
      await createSupplier.mutateAsync(payload);
    }
    setShowForm(false);
  }

  const activeMutation = createSupplier.isPending || updateSupplier.isPending;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Supplier master data"
        title="Suppliers and procurement partners"
        description="Track supplier terms, contact details, and reliability alongside the procurement workflow."
        actions={
          <button onClick={openCreate} className={buttonPrimary}>
            New supplier
          </button>
        }
      />

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search suppliers…"
        className={`${inputClass} sm:max-w-xs`}
      />

      <DataTable
        isLoading={isLoading}
        rows={suppliers ?? []}
        rowKey={(s) => s.id}
        columns={[
          { key: "name", header: "Supplier", render: (s) => <span className="text-slate-100">{s.name}</span> },
          { key: "country", header: "Country", render: (s) => <span className="text-slate-400">{s.country}</span> },
          {
            key: "email",
            header: "Email",
            render: (s) => <span className="font-mono text-xs text-slate-400">{s.contactEmail ?? "—"}</span>,
          },
          {
            key: "phone",
            header: "Phone",
            render: (s) => <span className="text-slate-400">{s.contactPhone ?? "—"}</span>,
          },
          {
            key: "terms",
            header: "Payment terms",
            render: (s) => <span className="text-slate-400">{s.paymentTerms ?? "—"}</span>,
          },
          {
            key: "created",
            header: "Added",
            render: (s) => <span className="text-slate-500">{formatDate(s.createdAt)}</span>,
          },
          {
            key: "status",
            header: "Status",
            render: (s) => <StatusBadge status={s.isActive ? "active" : "inactive"} />,
          },
          {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (s) => (
              <div className="flex items-center justify-end gap-2">
                <button onClick={() => openEdit(s)} className="text-xs text-cyan-200 hover:text-cyan-100">
                  Edit
                </button>
                {s.isActive && (
                  <button
                    onClick={() => {
                      if (window.confirm(`Archive ${s.name}?`)) archiveSupplier.mutate(s.id);
                    }}
                    className="text-xs text-slate-500 hover:text-red-400"
                  >
                    Archive
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />

      {showForm && (
        <Modal title={editing ? `Edit ${editing.name}` : "New supplier"} onClose={() => setShowForm(false)} wide>
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className={labelClass}>
                Name
              </label>
              <input id="name" {...register("name")} placeholder="e.g. Global Trading Ltd" className={inputClass} />
              {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="country" className={labelClass}>
                Country
              </label>
              <input id="country" {...register("country")} placeholder="e.g. China" className={inputClass} />
              {errors.country && <p className="mt-1 text-xs text-red-400">{errors.country.message}</p>}
            </div>

            <div>
              <label htmlFor="contactEmail" className={labelClass}>
                Email
              </label>
              <input id="contactEmail" type="email" {...register("contactEmail")} placeholder="sales@supplier.com" className={inputClass} />
              {errors.contactEmail && <p className="mt-1 text-xs text-red-400">{errors.contactEmail.message}</p>}
            </div>

            <div>
              <label htmlFor="contactPhone" className={labelClass}>
                Phone
              </label>
              <input id="contactPhone" {...register("contactPhone")} placeholder="+86 10 xxx xxxx" className={inputClass} />
            </div>

            <div>
              <label htmlFor="paymentTerms" className={labelClass}>
                Payment terms
              </label>
              <input id="paymentTerms" {...register("paymentTerms")} placeholder="e.g. T/T 30 days" className={inputClass} />
            </div>

            {createSupplier.isError && (
              <p role="alert" className="font-mono text-xs text-red-400 border-l-2 border-red-500 pl-3 py-1 sm:col-span-2">
                {(createSupplier.error as any)?.response?.data?.error ?? "Couldn't save the supplier. Try again."}
              </p>
            )}

            <div className="flex justify-end gap-3 sm:col-span-2">
              <button type="button" onClick={() => setShowForm(false)} className={buttonSecondary}>
                Cancel
              </button>
              <button type="submit" disabled={activeMutation} className={buttonPrimary}>
                {activeMutation ? "Saving…" : editing ? "Save changes" : "Create supplier"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}