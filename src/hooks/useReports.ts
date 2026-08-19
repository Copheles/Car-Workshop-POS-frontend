import { useQuery } from "@tanstack/react-query";
import {
  getCashSummary,
  getProfitReport,
  getSalesReport,
  type CashSummaryParams,
  type ProfitReportParams,
  type SalesReportParams,
} from "@/apis/report.api";
import { STALE_TIME } from "@/lib/queryConfig";
import { queryKeys } from "@/lib/queryKeys";

export function useSalesReport(
  params: SalesReportParams,
  options: { enabled?: boolean } = {},
) {
  const { enabled = true } = options;
  return useQuery({
    queryKey: queryKeys.reports.sales(params),
    queryFn: () => getSalesReport(params),
    staleTime: STALE_TIME.reports,
    placeholderData: (prev) => prev,
    enabled,
  });
}

export function useCashSummary(params: CashSummaryParams) {
  return useQuery({
    queryKey: queryKeys.reports.cashSummary(params),
    queryFn: () => getCashSummary(params),
    staleTime: STALE_TIME.reports,
    placeholderData: (prev) => prev,
  });
}

export function useProfitReport(
  params: ProfitReportParams,
  options: { enabled?: boolean } = {},
) {
  const { enabled = true } = options;
  return useQuery({
    queryKey: queryKeys.reports.profit(params),
    queryFn: () => getProfitReport(params),
    staleTime: STALE_TIME.reports,
    placeholderData: (prev) => prev,
    enabled,
  });
}
