export type Role = "superadmin" | "admin" | "staff";

export interface AuthUser {
  role: Role;
  username: string;
  staffId?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: AuthUser;
  csrfToken: string;
}

export interface MeResponse {
  user: AuthUser;
  csrfToken: string;
}

export interface FieldErrors {
  [field: string]: string;
}

export interface ApiError {
  message: string;
  errors?: FieldErrors;
}
