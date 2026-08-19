import { axiosClient } from "@/lib/axios";
import { normalizePaginated } from "@/lib/pagination";
import { toQueryString } from "@/lib/queryParams";
import type {
  PaginatedResponse,
  Vehicle,
  VehicleInput,
} from "@/types/api";

export interface ListVehiclesParams {
  search?: string;
  customerId?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export async function listVehicles(
  params: ListVehiclesParams = {},
): Promise<PaginatedResponse<Vehicle>> {
  const { data } = await axiosClient.get<unknown>(
    `/api/vehicles${toQueryString(params)}`,
  );
  return normalizePaginated<Vehicle>(data, params);
}

export async function getVehicle(id: string): Promise<Vehicle> {
  const { data } = await axiosClient.get<Vehicle>(`/api/vehicles/${id}`);
  return data;
}

export async function createVehicle(input: VehicleInput): Promise<Vehicle> {
  const { data } = await axiosClient.post<Vehicle>("/api/vehicles", input);
  return data;
}

export async function updateVehicle(
  id: string,
  input: Partial<VehicleInput>,
): Promise<Vehicle> {
  const { data } = await axiosClient.patch<Vehicle>(
    `/api/vehicles/${id}`,
    input,
  );
  return data;
}

export async function deleteVehicle(id: string): Promise<void> {
  await axiosClient.delete(`/api/vehicles/${id}`);
}
