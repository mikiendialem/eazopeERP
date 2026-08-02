import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import PageHeader from "../../../components/ui/PageHeader";
import DataTable from "../../../components/ui/DataTable";
import Modal from "../../../components/ui/Modal";
import StatusBadge from "../../../components/ui/StatusBadge";
import { buttonPrimary, buttonSecondary, inputClass, labelClass } from "../../../components/ui/inputStyles";
import { formatCurrency } from "../../../lib/format";
import { useArchiveProduct, useCategories, useCreateCategory, useCreateProduct, useProducts, useUpdateProduct } from "../hooks/useProducts";
import type { Product } from "../types";

const productSchema = z.object({
  sku: z.string().min(2, "SKU needs at least 2 characters").max(30),
  name: z.string().min(2, "Enter a product name"),
  categoryId: z.coerce.number().int().positive("Choose a category"),
  purchasePriceUsd: z.coerce.number().positive("Enter a purchase price"),
  sellingPriceEtb: z.coerce.number().positive("Enter a selling price"),
  reorderLevel: z.coerce.number().int().min(0).default(0),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<number | undefined>(undefined);
  const [showForm, setShowForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const { data: products, isLoading } = useProducts({
    search: search || undefined,
    categoryId: categoryFilter,
  });
  const { data: categories } = useCategories();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const createCategory = useCreateCategory();
  const archiveProduct = useArchiveProduct();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({ resolver: zodResolver(productSchema) });

  function openCreate() {
    setEditing(null);
    reset({
      sku: "",
      name: "",
      categoryId: undefined as unknown as number,
      purchasePriceUsd: undefined as unknown as number,
      sellingPriceEtb: undefined as unknown as number,
      reorderLevel: 0,
    });
    setShowForm(true);
  }

  function openEdit(product: Product) {
    setEditing(product);
    reset({
      sku: product.sku,
      name: product.name,
      categoryId: product.categoryId,
      purchasePriceUsd: product.purchasePriceUsd,
      sellingPriceEtb: product.sellingPriceEtb,
      reorderLevel: product.reorderLevel,
    });
    setShowForm(true);
  }

  async function onSubmit(values: ProductFormValues) {
    if (editing) {
      await updateProduct.mutateAsync({ id: editing.id, input: values });
    } else {
      await createProduct.mutateAsync(values);
    }
    setShowForm(false);
  }

  const activeMutation = createProduct.isPending || updateProduct.isPending;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Product catalog"
        title="Products and item setup"
        description="Manage product master data, packaging units, and stockable items used across procurement and sales."
        actions={
          <>
            <button onClick={() => setShowCategoryForm(true)} className={buttonSecondary}>
              Manage categories
            </button>
            <button onClick={openCreate} className={buttonPrimary}>
              New product
            </button>
          </>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or SKU…"
          className={`${inputClass} sm:max-w-xs`}
        />
        <select
          value={categoryFilter ?? ""}
          onChange={(e) => setCategoryFilter(e.target.value ? Number(e.target.value) : undefined)}
          className={`${inputClass} sm:max-w-xs`}
        >
          <option value="">All categories</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        isLoading={isLoading}
        rows={products ?? []}
        rowKey={(p) => p.id}
        columns={[
          {
            key: "sku",
            header: "SKU",
            render: (p) => <span className="font-mono text-xs text-cyan-200">{p.sku}</span>,
          },
          { key: "name", header: "Name", render: (p) => <span className="text-slate-100">{p.name}</span> },
          {
            key: "category",
            header: "Category",
            render: (p) => <span className="text-slate-400">{p.category.name}</span>,
          },
          {
            key: "purchase",
            header: "Purchase (USD)",
            align: "right",
            render: (p) => <span className="text-slate-300">{formatCurrency(p.purchasePriceUsd, "USD")}</span>,
          },
          {
            key: "selling",
            header: "Selling (ETB)",
            align: "right",
            render: (p) => <span className="text-slate-300">{formatCurrency(p.sellingPriceEtb)}</span>,
          },
          {
            key: "reorder",
            header: "Reorder level",
            align: "right",
            render: (p) => <span className="text-slate-400">{p.reorderLevel}</span>,
          },
          {
            key: "status",
            header: "Status",
            render: (p) => <StatusBadge status={p.isActive ? "active" : "inactive"} />,
          },
          {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (p) => (
              <div className="flex items-center justify-end gap-2">
                <button onClick={() => openEdit(p)} className="text-xs text-cyan-200 hover:text-cyan-100">
                  Edit
                </button>
                {p.isActive && (
                  <button
                    onClick={() => {
                      if (window.confirm(`Archive ${p.name}?`)) archiveProduct.mutate(p.id);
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
        <Modal title={editing ? `Edit ${editing.name}` : "New product"} onClose={() => setShowForm(false)} wide>
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sku" className={labelClass}>
                SKU
              </label>
              <input id="sku" {...register("sku")} placeholder="e.g. RICE-025" className={inputClass} />
              {errors.sku && <p className="mt-1 text-xs text-red-400">{errors.sku.message}</p>}
            </div>

            <div>
              <label htmlFor="name" className={labelClass}>
                Name
              </label>
              <input id="name" {...register("name")} placeholder="e.g. Long Grain Rice 25kg" className={inputClass} />
              {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="categoryId" className={labelClass}>
                Category
              </label>
              <select id="categoryId" {...register("categoryId")} className={inputClass}>
                <option value="">Choose a category</option>
                {categories?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && <p className="mt-1 text-xs text-red-400">{errors.categoryId.message}</p>}
            </div>

            <div>
              <label htmlFor="reorderLevel" className={labelClass}>
                Reorder level
              </label>
              <input id="reorderLevel" type="number" min={0} {...register("reorderLevel")} className={inputClass} />
              {errors.reorderLevel && <p className="mt-1 text-xs text-red-400">{errors.reorderLevel.message}</p>}
            </div>

            <div>
              <label htmlFor="purchasePriceUsd" className={labelClass}>
                Purchase price (USD)
              </label>
              <input
                id="purchasePriceUsd"
                type="number"
                step="0.01"
                min="0"
                {...register("purchasePriceUsd")}
                className={inputClass}
              />
              {errors.purchasePriceUsd && <p className="mt-1 text-xs text-red-400">{errors.purchasePriceUsd.message}</p>}
            </div>

            <div>
              <label htmlFor="sellingPriceEtb" className={labelClass}>
                Selling price (ETB)
              </label>
              <input
                id="sellingPriceEtb"
                type="number"
                step="0.01"
                min="0"
                {...register("sellingPriceEtb")}
                className={inputClass}
              />
              {errors.sellingPriceEtb && <p className="mt-1 text-xs text-red-400">{errors.sellingPriceEtb.message}</p>}
            </div>

            {createProduct.isError && (
              <p role="alert" className="font-mono text-xs text-red-400 border-l-2 border-red-500 pl-3 py-1 sm:col-span-2">
                {(createProduct.error as any)?.response?.data?.error ?? "Couldn't save the product. Try again."}
              </p>
            )}

            <div className="flex justify-end gap-3 sm:col-span-2">
              <button type="button" onClick={() => setShowForm(false)} className={buttonSecondary}>
                Cancel
              </button>
              <button type="submit" disabled={activeMutation} className={buttonPrimary}>
                {activeMutation ? "Saving…" : editing ? "Save changes" : "Create product"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showCategoryForm && (
        <CategoryModal onClose={() => setShowCategoryForm(false)} />
      )}
    </div>
  );
}

function CategoryModal({ onClose }: { onClose: () => void }) {
  const { data: categories } = useCategories();
  const createCategory = useCreateCategory();
  const [name, setName] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return;
    await createCategory.mutateAsync(name.trim());
    setName("");
  }

  return (
    <Modal title="Product categories" onClose={onClose}>
      <form onSubmit={onSubmit} className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name"
          className={inputClass}
        />
        <button type="submit" disabled={createCategory.isPending || name.trim().length < 2} className={buttonPrimary}>
          Add
        </button>
      </form>

      <ul className="mt-4 space-y-2">
        {categories?.map((c) => (
          <li key={c.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm">
            <span className="text-slate-200">{c.name}</span>
            <span className="font-mono text-[10px] text-slate-500">ID {c.id}</span>
          </li>
        ))}
        {categories?.length === 0 && (
          <li className="py-6 text-center font-mono text-xs text-slate-500">No categories yet. Add the first one above.</li>
        )}
      </ul>
    </Modal>
  );
}