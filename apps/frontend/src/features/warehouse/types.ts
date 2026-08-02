export interface Warehouse {
  id: number;
  name: string;
  location: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateWarehouseInput {
  name: string;
  location?: string;
}

export interface UpdateWarehouseInput {
  name?: string;
  location?: string;
  isActive?: boolean;
}