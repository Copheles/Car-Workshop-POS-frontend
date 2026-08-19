import { axiosClient } from "@/lib/axios";
import { normalizePaginated } from "@/lib/pagination";
import { toQueryString } from "@/lib/queryParams";
import type {
  OrderDetail,
  OrderListItem,
  OrderReceipt,
  OrderStatus,
  PaginatedResponse,
  PaymentType,
} from "@/types/api";

export interface ListOrdersParams {
  search?: string;
  fromDate?: string;
  toDate?: string;
  paymentType?: PaymentType;
  status?: OrderStatus;
  customerId?: string;
  page?: number;
  limit?: number;
}

export async function listOrders(
  params: ListOrdersParams = {},
): Promise<PaginatedResponse<OrderListItem>> {
  const { data } = await axiosClient.get<unknown>(
    `/api/orders${toQueryString(params)}`,
  );
  return normalizePaginated<OrderListItem>(data, params);
}

export async function getOrder(id: string): Promise<OrderDetail> {
  const { data } = await axiosClient.get<OrderDetail>(`/api/orders/${id}`);
  return data;
}

export async function getOrderReceipt(id: string): Promise<OrderReceipt> {
  const { data } = await axiosClient.get<OrderReceipt>(
    `/api/orders/${id}/receipt`,
  );
  return data;
}

export async function updateOrderStatus(
  id: string,
  status: Extract<OrderStatus, "COMPLETED" | "CANCELLED">,
): Promise<OrderDetail> {
  const { data } = await axiosClient.patch<OrderDetail>(
    `/api/orders/${id}/status`,
    { status },
  );
  return data;
}

export interface AddOrderPaymentInput {
  paymentType: PaymentType;
  paidAmount: number;
  note?: string | null;
}

export interface RefundOrderInput {
  paymentType: PaymentType;
  note?: string | null;
  items: Array<{
    orderItemId: string;
    quantity: number;
    restock: boolean;
  }>;
}

export async function addOrderPayment(
  id: string,
  input: AddOrderPaymentInput,
): Promise<OrderDetail> {
  const { data } = await axiosClient.post<OrderDetail>(
    `/api/orders/${id}/payments`,
    input,
  );
  return data;
}

export async function refundOrder(
  id: string,
  input: RefundOrderInput,
): Promise<OrderDetail> {
  const { data } = await axiosClient.post<OrderDetail>(
    `/api/orders/${id}/refunds`,
    input,
  );
  return data;
}
