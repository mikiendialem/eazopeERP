export interface Supplier {
  id: number;
  name: string;
  country: string;
  contactEmail: string | null;
  contactPhone: string | null;
  paymentTerms: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateSupplierInput {
  name: string;
  country: string;
  contactEmail?: string;
  contactPhone?: string;
  paymentTerms?: string;
}

export interface UpdateSupplierInput {
  name?: string;
  country?: string;
  contactEmail?: string;
  contactPhone?: string;
  paymentTerms?: string;
}