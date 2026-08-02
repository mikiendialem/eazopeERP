export interface Customer {
  id: number;
  name: string;
  companyName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  creditLimitEtb: number;
  paymentTerms: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateCustomerInput {
  name: string;
  companyName?: string;
  contactEmail?: string;
  contactPhone?: string;
  creditLimitEtb: number;
  paymentTerms?: string;
}

export interface UpdateCustomerInput {
  name?: string;
  companyName?: string;
  contactEmail?: string;
  contactPhone?: string;
  creditLimitEtb?: number;
  paymentTerms?: string;
}