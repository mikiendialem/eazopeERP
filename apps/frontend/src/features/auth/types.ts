export type RoleName =
  | "admin" | "manager" | "procurement_officer"
  | "warehouse_officer" | "sales_officer" | "finance_officer";

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: RoleName;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}
