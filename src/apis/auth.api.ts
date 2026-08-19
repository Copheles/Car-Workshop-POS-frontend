import { axiosClient } from "@/lib/axios";
import { clearCsrfToken, setCsrfToken } from "@/lib/csrf";
import type {
  LoginCredentials,
  LoginResponse,
  MeResponse,
  AuthUser,
} from "@/types/auth";

export async function login(
  credentials: LoginCredentials,
): Promise<LoginResponse> {
  const { data } = await axiosClient.post<LoginResponse>(
    "/auth/login",
    credentials,
  );
  setCsrfToken(data.csrfToken);
  return data;
}

export async function me(): Promise<AuthUser> {
  const { data } = await axiosClient.get<MeResponse>("/auth/me");
  setCsrfToken(data.csrfToken);
  return data.user;
}

export async function logout(): Promise<{ ok: boolean }> {
  try {
    const { data } = await axiosClient.post<{ ok: boolean }>("/auth/logout");
    return data;
  } finally {
    clearCsrfToken();
  }
}

export async function changePassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ ok: boolean }> {
  const { data } = await axiosClient.patch<{ ok: boolean }>(
    "/auth/password",
    input,
  );
  return data;
}
