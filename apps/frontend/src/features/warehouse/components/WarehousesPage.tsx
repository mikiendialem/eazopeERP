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
import { useCreateWarehouse, useUpdateWarehouse, useWarehouses } from "../hooks/useWarehouses";
import type { Warehouse } from "../types";

const warehouseSchema = z.object({
  name: z.string().min(2, "Enter a warehouse name"),
  location: z.string().optional(),
});

type WarehouseFormValues = z.infer<typeof warehouseSchema>;

export default function WarehousesPage() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Warehouse | null>(null);

  const { data: warehouses, isLoading } = useWarehouses();
  const createWarehouse = useCreateWarehouse();
  const updateWarehouse = useUpdateWarehouse();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<WarehouseFormValues>({ resolver: zodResolver(warehouseSchema) });

  function openCreate() {
    setEditing(null);
    reset({ name: "", location: "" });
    setShowForm(true);
  }

  function openEdit(warehouse: Warehouse) {
    setEditing(warehouse);
    reset({ name: warehouse.name, location: warehouse.location ?? "" });
    setShowForm(true);
  }

  async function onSubmit(values: WarehouseFormValues) {
    const payload = { name: values.name, location: values.location || undefined };
    if (editing) {
      await updateWarehouse.mutateAsync({ id: editing.id, input: payload });
    } else {
      await createWarehouse.mutateAsync(payload);
    }
    setShowForm(false);
  }

  const activeMutation = createWarehouse.isPending || updateWarehouse.isPending;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Warehouse control"
        title="Warehouses and locations"
        description="Coordinate receiving, putaway, picking, and dispatch with a single live warehouse picture."
        actions={
          <button onClick={openCreate} className={buttonPrimary}>
            New warehouse
          </button>
        }
      />

      <DataTable
        isLoading={isLoading}
        rows={warehouses ?? []}
        rowKey={(w) => w.id}
        columns={[
          { key: "name", header: "Warehouse", render: (w) => <span className="text-slate-100">{w.name}</span> },
          {
            key: "location",
            header: "Location",
            render: (w) => <span className="text-slate-400">{w.location ?? "—"}</span>,
          },
          {
            key: "created",
            header: "Created",
            render: (w) => <span className="text-slate-500">{formatDate(w.createdAt)}</span>,
          },
          {
            key: "status",
            header: "Status",
            render: (w) => <StatusBadge status={w.isActive ? "active" : "inactive"} />,
          },
          {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (w) => (
              <button onClick={() => openEdit(w)} className="text-xs text-cyan-200 hover:text-cyan-100">
                Edit
              </button>
            ),
          },
        ]}
      />

      {showForm && (
        <Modal title={editing ? `Edit ${editing.name}` : "New warehouse"} onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="name" className={labelClass}>
                Name
              </label>
              <input id="name" {...register("name")} placeholder="e.g. Addis Ababa HQ" className={inputClass} />
              {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="location" className={labelClass}>
                Location
              </label>
              <input id="location" {...register("location")} placeholder="e.g. Bole, Addis Ababa" className={inputClass} />
            </div>

            {createWarehouse.isError && (
              <p role="alert" className="font-mono text-xs text-red-400 border-l-2 border-red-500 pl-3 py-1">
                {(createWarehouse.error as any)?.response?.data?.error ?? "Couldn't save the warehouse. Try again."}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className={buttonSecondary}>
                Cancel
              </button>
              <button type="submit" disabled={activeMutation} className={buttonPrimary}>
                {activeMutation ? "Saving…" : editing ? "Save changes" : "Create warehouse"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}