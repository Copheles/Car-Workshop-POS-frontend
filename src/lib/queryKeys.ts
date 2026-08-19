import type {
  ListCustomersParams,
  ListOutstandingCustomersParams,
} from "@/apis/customer.api";
import type { ListSuppliersParams } from "@/apis/supplier.api";
import type { ListExpensesParams } from "@/apis/expense.api";
import type { ListVehiclesParams } from "@/apis/vehicle.api";
import type { ListServiceCatalogParams } from "@/apis/serviceCatalog.api";
import type { ListJobCardsParams } from "@/apis/jobCard.api";
import type { ListOrdersParams } from "@/apis/order.api";
import type { ListPosProductsParams } from "@/apis/pos.api";
import type { ListProductsParams } from "@/apis/product.api";
import type {
  CashSummaryParams,
  InventoryBalanceParams,
  ProfitReportParams,
  SalesReportParams,
} from "@/apis/report.api";
import type { ListStockMovementsParams } from "@/apis/stockMovement.api";

export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
  },
  pos: {
    all: ["pos-products"] as const,
    list: (params: ListPosProductsParams) =>
      [...queryKeys.pos.all, "list", params] as const,
  },
  orders: {
    all: ["orders"] as const,
    list: (params: ListOrdersParams) =>
      [...queryKeys.orders.all, "list", params] as const,
    detail: (id: string) => [...queryKeys.orders.all, "detail", id] as const,
    receipt: (id: string) =>
      [...queryKeys.orders.all, "receipt", id] as const,
    todayCount: (date: string) =>
      [...queryKeys.orders.all, "today-count", date] as const,
  },
  customers: {
    all: ["customers"] as const,
    list: (params: ListCustomersParams) =>
      [...queryKeys.customers.all, "list", params] as const,
    outstanding: (params: ListOutstandingCustomersParams) =>
      [...queryKeys.customers.all, "outstanding", params] as const,
  },
  suppliers: {
    all: ["suppliers"] as const,
    list: (params: ListSuppliersParams) =>
      [...queryKeys.suppliers.all, "list", params] as const,
  },
  vehicles: {
    all: ["vehicles"] as const,
    list: (params: ListVehiclesParams) =>
      [...queryKeys.vehicles.all, "list", params] as const,
  },
  serviceCatalog: {
    all: ["service-catalog"] as const,
    list: (params: ListServiceCatalogParams) =>
      [...queryKeys.serviceCatalog.all, "list", params] as const,
  },
  jobCards: {
    all: ["job-cards"] as const,
    list: (params: ListJobCardsParams) =>
      [...queryKeys.jobCards.all, "list", params] as const,
    detail: (id: string) => [...queryKeys.jobCards.all, "detail", id] as const,
  },
  stock: {
    all: ["inventory-balance"] as const,
    balance: (params: InventoryBalanceParams) =>
      [...queryKeys.stock.all, params] as const,
    movements: (params: ListStockMovementsParams) =>
      ["stock-movements", params] as const,
  },
  reports: {
    all: ["reports"] as const,
    sales: (params: SalesReportParams) =>
      [...queryKeys.reports.all, "sales", params] as const,
    cashSummary: (params: CashSummaryParams) =>
      [...queryKeys.reports.all, "cash-summary", params] as const,
    profit: (params: ProfitReportParams) =>
      [...queryKeys.reports.all, "profit", params] as const,
  },
  products: {
    all: ["products"] as const,
    list: (params: ListProductsParams) =>
      [...queryKeys.products.all, "list", params] as const,
    detail: (id: string) => [...queryKeys.products.all, "detail", id] as const,
  },
  categories: {
    all: ["categories"] as const,
    list: (type?: "TOP" | "SUB") =>
      [...queryKeys.categories.all, type ?? "all"] as const,
  },
  expenses: {
    all: ["expenses"] as const,
    list: (params: ListExpensesParams) =>
      [...queryKeys.expenses.all, "list", params] as const,
  },
  settings: {
    all: ["settings"] as const,
    store: () => [...queryKeys.settings.all, "store"] as const,
  },
} as const;
