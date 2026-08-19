import { axiosClient } from "@/lib/axios";
import { normalizePaginated } from "@/lib/pagination";
import { toQueryString } from "@/lib/queryParams";
import type {
  PaginatedResponse,
  Supplier,
  SupplierInput,
} from "@/types/api";

export interface ListSuppliersParams {
  search?: string;
  contact?: "WITH_PHONE" | "NO_PHONE";
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export async function listSuppliers(
  params: ListSuppliersParams = {},
): Promise<PaginatedResponse<Supplier>> {
  const { data } = await axiosClient.get<unknown>(
    `/api/suppliers${toQueryString(params)}`,
  );
  return normalizePaginated<Supplier>(data, params);
}

export async function getSupplier(id: string): Promise<Supplier> {
  const { data } = await axiosClient.get<Supplier>(`/api/suppliers/${id}`);
  return data;
}

export async function createSupplier(input: SupplierInput): Promise<Supplier> {
  const { data } = await axiosClient.post<Supplier>("/api/suppliers", input);
  return data;
}

export async function updateSupplier(
  id: string,
  input: Partial<SupplierInput>,
): Promise<Supplier> {
  const { data } = await axiosClient.patch<Supplier>(
    `/api/suppliers/${id}`,
    input,
  );
  return data;
}

export async function deleteSupplier(id: string): Promise<void> {
  await axiosClient.delete(`/api/suppliers/${id}`);
}
