import { axiosClient } from "@/lib/axios";
import { toQueryString } from "@/lib/queryParams";
import type {
  PaginatedResponse,
  ServiceCatalogInput,
  ServiceCatalogItem,
} from "@/types/api";

export interface ListServiceCatalogParams {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export async function listServiceCatalog(
  params: ListServiceCatalogParams = {},
): Promise<PaginatedResponse<ServiceCatalogItem>> {
  const { data } = await axiosClient.get<PaginatedResponse<ServiceCatalogItem>>(
    `/api/service-catalog${toQueryString(params)}`,
  );
  return data;
}

export async function getServiceCatalogItem(
  id: string,
): Promise<ServiceCatalogItem> {
  const { data } = await axiosClient.get<ServiceCatalogItem>(
    `/api/service-catalog/${id}`,
  );
  return data;
}

export async function createServiceCatalogItem(
  input: ServiceCatalogInput,
): Promise<ServiceCatalogItem> {
  const { data } = await axiosClient.post<ServiceCatalogItem>(
    "/api/service-catalog",
    input,
  );
  return data;
}

export async function updateServiceCatalogItem(
  id: string,
  input: Partial<ServiceCatalogInput>,
): Promise<ServiceCatalogItem> {
  const { data } = await axiosClient.patch<ServiceCatalogItem>(
    `/api/service-catalog/${id}`,
    input,
  );
  return data;
}

export async function deleteServiceCatalogItem(id: string): Promise<void> {
  await axiosClient.delete(`/api/service-catalog/${id}`);
}
