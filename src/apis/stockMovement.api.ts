import { axiosClient } from "@/lib/axios";
import { normalizePaginated } from "@/lib/pagination";
import { toQueryString } from "@/lib/queryParams";
import type { PaginatedResponse } from "@/types/api";

export type StockMovementType = "IN" | "OUT" | "OUT_RETURN" | "REPACK";

export interface StockMovementProductRef {
  id: string;
  name: string;
  code: string;
  barcode: string | null;
  stockQty: number;
}

export interface StockMovementUserRef {
  id: string;
  username: string;
  role: string;
}

export interface StockMovementSupplierRef {
  id: string;
  name: string;
  phone: string | null;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName?: string;
  productCode?: string;
  type: StockMovementType;
  quantity: number;
  buyPrice: number | null;
  note: string | null;
  purchaseDate: string;
  supplierId?: string | null;
  createdAt: string;
  product?: StockMovementProductRef;
  supplier?: StockMovementSupplierRef | null;
  createdBy?: StockMovementUserRef | null;
}

export interface CreateStockMovementInput {
  productId: string;
  type: StockMovementType;
  quantity: number;
  buyPrice?: number | null;
  purchaseDate?: string | null;
  supplierId?: string | null;
  note?: string | null;
}

export interface ListStockMovementsParams {
  productId?: string;
  type?: StockMovementType;
  intakeOnly?: boolean;
  fromDate?: string;
  toDate?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export async function listStockMovements(
  params: ListStockMovementsParams = {},
): Promise<PaginatedResponse<StockMovement>> {
  const { data } = await axiosClient.get<unknown>(
    `/api/stock-movements${toQueryString(params)}`,
  );
  return normalizePaginated<StockMovement>(data, params);
}

export async function createStockMovement(
  input: CreateStockMovementInput,
): Promise<StockMovement> {
  const { data } = await axiosClient.post<StockMovement>(
    "/api/stock-movements",
    input,
  );
  return data;
}
