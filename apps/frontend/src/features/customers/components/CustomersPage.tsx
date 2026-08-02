import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import PageHeader from "../../../components/ui/PageHeader";
import DataTable from "../../../components/ui/DataTable";
import Modal from "../../../components/ui/Modal";
import StatusBadge from "../../../components/ui/StatusBadge";
import { buttonPrimary, buttonSecondary, inputClass, labelClass } from "../../../components/ui/inputStyles";
import { formatCurrency, formatDate } from "../../../lib/format";
import { useArchiveCustomer, useCreateCustomer, useCustomers, useUpdateCustomer } from "../hooks/useCustomers";
import type { Customer } from "../types";

const customerSchema = z.object({
  name: z.string().min(2, "Enter a customer name"),
  companyName: z.string().optional(),
  contactEmail: z.string().email("Enter a valid email").optional().or(z.literal("")),
  contactPhone: z.string().optional(),
  creditLimitEtb: z.coerce.number().min(0).default(0),
  paymentTerms: z.string().optional(),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);

  const { data: customers, isLoading } = useCustomers(search || undefined);
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();
  const archiveCustomer = useArchiveCustomer();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomerFormValues>({ resolver: zodResolver(customerSchema) });

  function openCreate() {
    setEditing(null);
    reset({
      name: "",
      companyName: "",
      contactEmail: "",
      contactPhone: "",
      creditLimitEtb: 0,
      paymentTerms: "",
    });
    setShowForm(true);
  }

  function openEdit(customer: Customer) {
    setEditing(customer);
    reset({
      name: customer.name,
      companyName: customer.companyName ?? "",
      contactEmail: customer.contactEmail ?? "",
      contactPhone: customer.contactPhone ?? "",
      creditLimitEtb: customer.creditLimitEtb,
      paymentTerms: customer.paymentTerms ?? "",
    });
    setShowForm(true);
  }

  async function onSubmit(values: CustomerFormValues) {
    const payload = {
      name: values.name,
      companyName: values.companyName || undefined,
      contactEmail: values.contactEmail || undefined,
      contactPhone: values.contactPhone || undefined,
      creditLimitEtb: values.creditLimitEtb,
      paymentTerms: values.paymentTerms || undefined,
    };
    if (editing) {
      await updateCustomer.mutateAsync({ id: editing.id, input: payload });
    } else {
      await createCustomer.mutateAsync(payload);
    }
    setShowForm(false);
  }

  const activeMutation = createCustomer.isPending || updateCustomer.isPending;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer master data"
        title="Customers and accounts"
        description="Keep customer records, credit settings, and contact details in one place for the sales team."
        actions={
          <button onClick={openCreate} className={buttonPrimary}>
            New customer
          </button>
        }
      />

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search customers…"
        className={`${inputClass} sm:max-w-xs`}
      />

      <DataTable
        isLoading={isLoading}
        rows={customers ?? []}
        rowKey={(c) => c.id}
        columns={[
          { key: "name", header: "Customer", render: (c) => <span className="text-slate-100">{c.name}</span> },
          {
            key: "company",
            header: "Company",
            render: (c) => <span className="text-slate-400">{c.companyName ?? "—"}</span>,
          },
          {
            key: "email",
            header: "Email",
            render: (c) => <span className="font-mono text-xs text-slate-400">{c.contactEmail ?? "—"}</span>,
          },
          {
            key: "phone",
            header: "Phone",
            render: (c) => <span className="text-slate-400">{c.contactPhone ?? "—"}</span>,
          },
          {
            key: "credit",
            header: "Credit limit (ETB)",
            align: "right",
            render: (c) => <span className="text-slate-300">{formatCurrency(c.creditLimitEtb)}</span>,
          },
          {
            key: "terms",
            header: "Payment terms",
            render: (c) => <span className="text-slate-400">{c.paymentTerms ?? "—"}</span>,
          },
          {
            key: "created",
            header: "Created",
            render: (c) => <span className="text-slate-500">{formatDate(c.createdAt)}</span>,
          },
          {
            key: "status",
            header: "Status",
            render: (c) => <StatusBadge status={c.isActive ? "active" : "inactive"} />,
          },
          {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (c) => (
              <div className="flex items-center justify-end gap-2">
                <button onClick={() => openEdit(c)} className="text-xs text-cyan-200 hover:text-cyan-100">
                  Edit
                </button>
                {c.isActive && (
                  <button
                    onClick={() => {
                      if (window.confirm(`Archive ${c.name}?`)) archiveCustomer.mutate(c.id);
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
        <Modal title={editing ? `Edit ${editing.name}` : "New customer"} onClose={() => setShowForm(false)} wide>
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className={labelClass}>
                Name
              </label>
              <input id="name" {...register("name")} placeholder="e.g. Abebe Kebede" className={inputClass} />
              {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="companyName" className={labelClass}>
                Company
              </label>
              <input id="companyName" {...register("companyName")} placeholder="e.g. Kebede Trading PLC" className={inputClass} />
            </div>

            <div>
              <label htmlFor="contactEmail" className={labelClass}>
                Email
              </label>
              <input id="contactEmail" type="email" {...register("contactEmail")} placeholder="name@company.com" className={inputClass} />
              {errors.contactEmail && <p className="mt-1 text-xs text-red-400">{errors.contactEmail.message}</p>}
            </div>

            <div>
              <label htmlFor="contactPhone" className={labelClass}>
                Phone
              </label>
              <input id="contactPhone" {...register("contactPhone")} placeholder="+251 9xx xxx xxx" className={inputClass} />
            </div>

            <div>
              <label htmlFor="creditLimitEtb" className={labelClass}>
                Credit limit (ETB)
              </label>
              <input
                id="creditLimitEtb"
                type="number"
                step="0.01"
                min="0"
                {...register("creditLimitEtb")}
                className={inputClass}
              />
              {errors.creditLimitEtb && <p className="mt-1 text-xs text-red-400">{errors.creditLimitEtb.message}</p>}
            </div>

            <div>
              <label htmlFor="paymentTerms" className={labelClass}>
                Payment terms
              </label>
              <input id="paymentTerms" {...register("paymentTerms")} placeholder="e.g. Net 30" className={inputClass} />
            </div>

            {createCustomer.isError && (
              <p role="alert" className="font-mono text-xs text-red-400 border-l-2 border-red-500 pl-3 py-1 sm:col-span-2">
                {(createCustomer.error as any)?.response?.data?.error ?? "Couldn't save the customer. Try again."}
              </p>
            )}

            <div className="flex justify-end gap-3 sm:col-span-2">
              <button type="button" onClick={() => setShowForm(false)} className={buttonSecondary}>
                Cancel
              </button>
              <button type="submit" disabled={activeMutation} className={buttonPrimary}>
                {activeMutation ? "Saving…" : editing ? "Save changes" : "Create customer"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}