export interface Role {
  id: number;
  name: string;
}

export interface ManagedUser {
  id: number;
  fullName: string;
  email: string;
  roleId: number;
  isActive: boolean;
  role: { name: string };
}

export interface CreateUserInput {
  fullName: string;
  email: string;
  password: string;
  roleId: number;
}

export interface ResetPasswordResult {
  temporaryPassword: string;
}
