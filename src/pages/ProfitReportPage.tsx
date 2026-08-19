import { useTranslation } from "react-i18next";
import {
  Banknote,
  Package,
  Receipt,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { ErrorState, PageHeader } from "@/components/shared/PageStates";
import { PosPageShell } from "@/components/shared/pos/PosPageShell";
import { StatCard } from "@/components/shared/pos/StatCard";
import { PosToolbar, PosToolbarGroup } from "@/components/shared/pos/PosToolbar";
import { TableSkeleton } from "@/components/shared/pos/TableSkeleton";
import { DateRangeErrorHint } from "@/components/shared/pos/DateRangeErrorHint";
import { ProfitBreakdown } from "@/components/reports/ProfitBreakdown";
import { useUrlDateRangeParams } from "@/hooks/useUrlDateRangeParams";
import { useProfitReport } from "@/hooks/useReports";
import { formatMoney } from "@/lib/format";

export function ProfitReportPage() {
  const { t } = useTranslation();
  const {
    fromDate,
    toDate,
    setFromDate,
    setToDate,
    dateRangeValid,
    dateRangeError,
  } = useUrlDateRangeParams({ resetPage: false });

  const query = useProfitReport(
    {
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
    },
    { enabled: dateRangeValid },
  );
  const data = query.data;

  return (
    <PosPageShell>
      <PageHeader
        title={t("pos.modules.profitReport")}
        description={t("pos.profitReport.description")}
      />

      <PosToolbar>
        <PosToolbarGroup>
          <label className="grid gap-1 text-xs font-medium text-muted-foreground">
            {t("pos.reports.from")}
            <Input
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
            />
          </label>
          <label className="grid gap-1 text-xs font-medium text-muted-foreground">
            {t("pos.reports.to")}
            <Input
              type="date"
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
            />
          </label>
        </PosToolbarGroup>
      </PosToolbar>
      <DateRangeErrorHint message={dateRangeError} />

      {query.isLoading && !data && <TableSkeleton rows={4} cols={2} />}
      {query.isError && <ErrorState />}

      {data && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <StatCard
              icon={ShoppingCart}
              label={t("pos.reports.orderCount")}
              value={data.orderCount}
            />
            <StatCard
              icon={Banknote}
              label={t("pos.profitReport.revenue")}
              value={formatMoney(data.revenue)}
            />
            <StatCard
              icon={Wallet}
              label={t("pos.profitReport.netRevenue")}
              value={formatMoney(data.netRevenue)}
            />
            <StatCard
              icon={Package}
              label={t("pos.profitReport.cogs")}
              value={formatMoney(data.cogs)}
            />
            <StatCard
              icon={TrendingUp}
              label={t("pos.profitReport.grossProfit")}
              value={formatMoney(data.grossProfit)}
            />
            <StatCard
              icon={Receipt}
              label={t("pos.profitReport.netProfit")}
              value={formatMoney(data.netProfit)}
              accent
            />
          </div>

          <ProfitBreakdown data={data} />
        </div>
      )}
    </PosPageShell>
  );
}