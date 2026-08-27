import { axiosClient } from "@/lib/axios";
import { normalizePaginated } from "@/lib/pagination";
import { toQueryString } from "@/lib/queryParams";
import type {
  Availability,
  CashSummaryResponse,
  InventoryBalanceItem,
  InventoryBalanceResponse,
  PaymentType,
  ProfitReportResponse,
  SalesReportItem,
  SalesReportResponse,
  StockStatus,
} from "@/types/api";

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function numberOrZero(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export interface InventoryBalanceParams {
  search?: string;
  topCategoryId?: string;
  subCategoryId?: string;
  availability?: Availability;
  stockStatus?: StockStatus;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export async function getInventoryBalance(
  params: InventoryBalanceParams = {},
): Promise<InventoryBalanceResponse> {
  const { data } = await axiosClient.get<unknown>(
    `/api/reports/inventory-balance${toQueryString(params)}`,
  );
  const source = asRecord(data);
  const { items, meta } = normalizePaginated<InventoryBalanceItem>(data, params);
  return {
    items,
    meta,
    summary: {
      totalProducts: numberOrZero(asRecord(source.summary).totalProducts),
      totalStockQty: numberOrZero(asRecord(source.summary).totalStockQty),
      lowStockCount: numberOrZero(asRecord(source.summary).lowStockCount),
      outOfStockCount: numberOrZero(asRecord(source.summary).outOfStockCount),
    },
  };
}

export interface SalesReportParams {
  fromDate?: string;
  toDate?: string;
  topCategoryId?: string;
  subCategoryId?: string;
  productId?: string;
  lineType?: "PART" | "LABOR";
  paymentType?: PaymentType;
  page?: number;
  limit?: number;
}

export async function getSalesReport(
  params: SalesReportParams = {},
): Promise<SalesReportResponse> {
  const { data } = await axiosClient.get<unknown>(
    `/api/reports/sales${toQueryString(params)}`,
  );
  const summary = asRecord(asRecord(data).summary);
  const { items, meta } = normalizePaginated<SalesReportItem>(data, params);
  return {
    items,
    meta,
    summary: {
      soldQty: numberOrZero(summary.soldQty),
      grossAmount: numberOrZero(summary.grossAmount),
      discountAmount: numberOrZero(summary.discountAmount),
      netAmount: numberOrZero(summary.netAmount),
      estimatedProfit: numberOrZero(summary.estimatedProfit),
    },
  };
}

export interface CashSummaryParams {
  date?: string;
  fromDate?: string;
  toDate?: string;
  cashierId?: string;
}

function normalizeCashSummary(data: unknown): CashSummaryResponse {
  const source = (data && typeof data === "object" ? data : {}) as Partial<CashSummaryResponse>;
  return {
    date: source.date,
    fromDate: source.fromDate,
    toDate: source.toDate,
    salesTotal: source.salesTotal ?? 0,
    itemDiscount: source.itemDiscount ?? 0,
    orderDiscount: source.orderDiscount ?? 0,
    deliveryFee: source.deliveryFee ?? 0,
    taxAmount: source.taxAmount ?? 0,
    netSalesTotal: source.netSalesTotal ?? 0,
    orderCount: source.orderCount ?? 0,
    soldItemQty: source.soldItemQty ?? 0,
    totalRefunds: source.totalRefunds ?? 0,
    refundSummary: Array.isArray(source.refundSummary) ? source.refundSummary : [],
    totalExpenses: source.totalExpenses ?? 0,
    expenseSummary: Array.isArray(source.expenseSummary) ? source.expenseSummary : [],
    totalServiceFees: source.totalServiceFees ?? 0,
    cashInHand: source.cashInHand ?? 0,
    paymentSummary: Array.isArray(source.paymentSummary) ? source.paymentSummary : [],
  };
}

export async function getCashSummary(
  params: CashSummaryParams = {},
): Promise<CashSummaryResponse> {
  const { data } = await axiosClient.get<unknown>(
    `/api/reports/cash-summary${toQueryString(params)}`,
  );
  return normalizeCashSummary(data);
}

export interface ProfitReportParams {
  fromDate?: string;
  toDate?: string;
}

export async function getProfitReport(
  params: ProfitReportParams = {},
): Promise<ProfitReportResponse> {
  const { data } = await axiosClient.get<unknown>(
    `/api/reports/profit${toQueryString(params)}`,
  );
  const source = asRecord(data);
  const totals = asRecord(source.totals);
  return {
    fromDate: typeof source.fromDate === "string" ? source.fromDate : null,
    toDate: typeof source.toDate === "string" ? source.toDate : null,
    orderCount: numberOrZero(source.orderCount),
    revenue: numberOrZero(source.revenue),
    refunds: numberOrZero(source.refunds),
    netRevenue: numberOrZero(source.netRevenue),
    cogs: numberOrZero(source.cogs),
    grossProfit: numberOrZero(source.grossProfit),
    expenses: numberOrZero(source.expenses),
    netProfit: numberOrZero(source.netProfit),
    totals: {
      subtotal: numberOrZero(totals.subtotal),
      itemDiscount: numberOrZero(totals.itemDiscount),
      orderDiscount: numberOrZero(totals.orderDiscount),
      taxAmount: numberOrZero(totals.taxAmount),
    },
  };
}
