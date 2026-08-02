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
import { useUrlStringParam } from "@/hooks/useUrlQuery";
import { useProfitReport } from "@/hooks/useReports";
import { formatMoney } from "@/lib/format";

export function ProfitReportPage() {
  const { t } = useTranslation();
  const [fromDate, setFromDate] = useUrlStringParam("from");
  const [toDate, setToDate] = useUrlStringParam("to");

  const query = useProfitReport({
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
  });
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
              onChange={(event) =>
                setFromDate(event.target.value, { resetPage: false })
              }
            />
          </label>
          <label className="grid gap-1 text-xs font-medium text-muted-foreground">
            {t("pos.reports.to")}
            <Input
              type="date"
              value={toDate}
              onChange={(event) =>
                setToDate(event.target.value, { resetPage: false })
              }
            />
          </label>
        </PosToolbarGroup>
      </PosToolbar>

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

          <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-card sm:p-6">
            <h3 className="font-bold text-foreground">
              {t("pos.profitReport.breakdown")}
            </h3>
            <dl className="mt-4 space-y-2.5 text-sm">
              <SummaryRow
                label={t("pos.profitReport.revenue")}
                value={formatMoney(data.revenue)}
              />
              <SummaryRow
                label={t("pos.profitReport.refunds")}
                value={formatMoney(data.refunds)}
                negative
              />
              <SummaryRow
                label={t("pos.profitReport.netRevenue")}
                value={formatMoney(data.netRevenue)}
              />
              <SummaryRow
                label={t("pos.profitReport.cogs")}
                value={formatMoney(data.cogs)}
                negative
              />
              <SummaryRow
                label={t("pos.profitReport.grossProfit")}
                value={formatMoney(data.grossProfit)}
              />
              <SummaryRow
                label={t("pos.reports.expenses")}
                value={formatMoney(data.expenses)}
                negative
              />
              <SummaryRow
                label={t("pos.profitReport.netProfit")}
                value={formatMoney(data.netProfit)}
                strong
              />
            </dl>
          </section>
        </div>
      )}
    </PosPageShell>
  );
}

function SummaryRow({
  label,
  value,
  negative,
  strong,
}: {
  label: string;
  value: string;
  negative?: boolean;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={
          strong
            ? "font-bold text-foreground"
            : negative
              ? "text-destructive"
              : "text-foreground"
        }
      >
        {negative ? `− ${value}` : value}
      </dd>
    </div>
  );
}
