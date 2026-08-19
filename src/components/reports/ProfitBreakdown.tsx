import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Minus,
  Receipt,
  Scale,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { formatMoney, toMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ProfitReportResponse } from "@/types/api";

type ProfitBreakdownProps = {
  data: ProfitReportResponse;
};

export function ProfitBreakdown({ data }: ProfitBreakdownProps) {
  const { t } = useTranslation();

  const revenue = toMoney(data.revenue);
  const refunds = toMoney(data.refunds);
  const netRevenue = toMoney(data.netRevenue);
  const cogs = toMoney(data.cogs);
  const grossProfit = toMoney(data.grossProfit);
  const expenses = toMoney(data.expenses);
  const netProfit = toMoney(data.netProfit);

  const grossMarginPct =
    netRevenue > 0 ? Math.round((grossProfit / netRevenue) * 100) : 0;
  const netMarginPct =
    netRevenue > 0 ? Math.round((netProfit / netRevenue) * 100) : 0;

  const waterfallBase = netRevenue > 0 ? netRevenue : 1;
  const cogsShare = Math.min(100, (cogs / waterfallBase) * 100);
  const expenseShare = Math.min(100 - cogsShare, (expenses / waterfallBase) * 100);
  const profitShare = Math.max(0, 100 - cogsShare - expenseShare);

  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card">
      <div className="border-b border-border/60 bg-[var(--app-gradient)] px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-sm">
              <TrendingUp className="size-5" strokeWidth={2} />
            </span>
            <div>
              <h3 className="text-base font-bold text-foreground sm:text-lg">
                {t("pos.profitReport.breakdown")}
              </h3>
              <p className="text-xs text-muted-foreground sm:text-sm">
                {t("pos.profitReport.breakdownHint")}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <MarginChip
              label={t("pos.profitReport.grossMargin")}
              value={`${grossMarginPct}%`}
            />
            <MarginChip
              label={t("pos.profitReport.netMargin")}
              value={`${netMarginPct}%`}
              accent
            />
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-stretch">
          <StageCard
            step={1}
            title={t("pos.profitReport.stageSales")}
            icon={Wallet}
          >
            <LineItem label={t("pos.profitReport.revenue")} amount={revenue} />
            {refunds > 0 && (
              <LineItem
                label={t("pos.profitReport.refunds")}
                amount={refunds}
                deduction
              />
            )}
            <Subtotal
              label={t("pos.profitReport.netRevenue")}
              amount={netRevenue}
            />
          </StageCard>

          <FlowArrow />

          <StageCard
            step={2}
            title={t("pos.profitReport.stageCosts")}
            icon={Scale}
          >
            <LineItem
              label={t("pos.profitReport.cogs")}
              amount={cogs}
              deduction
            />
            <Subtotal
              label={t("pos.profitReport.grossProfit")}
              amount={grossProfit}
            />
          </StageCard>

          <FlowArrow />

          <StageCard
            step={3}
            title={t("pos.profitReport.stageResult")}
            icon={Receipt}
          >
            <LineItem
              label={t("pos.reports.expenses")}
              amount={expenses}
              deduction
            />
            <div className="mt-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3.5">
              <div className="flex items-end justify-between gap-3">
                <span className="text-sm font-semibold text-foreground">
                  {t("pos.profitReport.netProfit")}
                </span>
                <span
                  className={cn(
                    "text-xl font-bold tabular-nums tracking-tight sm:text-2xl",
                    netProfit >= 0 ? "text-primary" : "text-destructive",
                  )}
                >
                  {formatMoney(netProfit)}
                </span>
              </div>
            </div>
          </StageCard>
        </div>

        <div className="mt-8 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {t("pos.profitReport.waterfallTitle")}
          </p>
          <div
            className="flex h-4 overflow-hidden rounded-full bg-muted shadow-inner"
            role="img"
            aria-label={t("pos.profitReport.waterfallTitle")}
          >
            {profitShare > 0 && (
              <div
                className="h-full bg-[var(--brand-card-accent)] transition-[width]"
                style={{ width: `${profitShare}%` }}
              />
            )}
            {expenseShare > 0 && (
              <div
                className="h-full bg-amber-500/75 dark:bg-amber-500/60"
                style={{ width: `${expenseShare}%` }}
              />
            )}
            {cogsShare > 0 && (
              <div
                className="h-full bg-rose-500/70 dark:bg-rose-500/55"
                style={{ width: `${cogsShare}%` }}
              />
            )}
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <LegendDot
              className="bg-[var(--brand-card-accent)]"
              label={t("pos.profitReport.netProfit")}
            />
            <LegendDot
              className="bg-amber-500/75 dark:bg-amber-500/60"
              label={t("pos.reports.expenses")}
            />
            <LegendDot
              className="bg-rose-500/70 dark:bg-rose-500/55"
              label={t("pos.profitReport.cogs")}
            />
            <span className="w-full text-[11px] sm:w-auto">
              {t("pos.profitReport.waterfallBase", {
                amount: formatMoney(netRevenue),
              })}
            </span>
          </ul>
        </div>
      </div>
    </section>
  );
}

function MarginChip({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border px-3 py-2 text-center sm:min-w-[7.5rem]",
        accent
          ? "border-primary/25 bg-primary/10"
          : "border-border/70 bg-card/80",
      )}
    >
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          "mt-0.5 text-lg font-bold tabular-nums",
          accent ? "text-primary" : "text-foreground",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function StageCard({
  step,
  title,
  icon: Icon,
  children,
}: {
  step: number;
  title: string;
  icon: typeof Wallet;
  children: ReactNode;
}) {
  return (
    <article className="flex h-full flex-col rounded-xl border border-border/70 bg-muted/30 p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-background text-xs font-bold text-primary shadow-sm ring-1 ring-border/60">
          {step}
        </span>
        <span className="flex size-8 items-center justify-center rounded-lg bg-background text-muted-foreground shadow-sm ring-1 ring-border/60">
          <Icon className="size-4" />
        </span>
        <h4 className="text-sm font-bold text-foreground">{title}</h4>
      </div>
      <div className="flex flex-1 flex-col gap-2">{children}</div>
    </article>
  );
}

function FlowArrow() {
  return (
    <div
      className="hidden items-center justify-center text-muted-foreground/50 lg:flex"
      aria-hidden
    >
      <ArrowRight className="size-5" />
    </div>
  );
}

function LineItem({
  label,
  amount,
  deduction,
}: {
  label: string;
  amount: number;
  deduction?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-background/60 px-3 py-2.5 ring-1 ring-border/50">
      <span className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
        {deduction && (
          <Minus className="size-3 shrink-0 text-rose-500" strokeWidth={3} />
        )}
        <span className="truncate">{label}</span>
      </span>
      <span
        className={cn(
          "shrink-0 text-sm font-semibold tabular-nums",
          deduction
            ? "text-rose-600 dark:text-rose-400"
            : "text-foreground",
        )}
      >
        {deduction ? "\u2212" : ""}
        {formatMoney(amount)}
      </span>
    </div>
  );
}

function Subtotal({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/60 pt-3">
      <span className="text-sm font-semibold text-foreground">{label}</span>
      <span className="text-sm font-bold tabular-nums text-foreground">
        {formatMoney(amount)}
      </span>
    </div>
  );
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <li className="flex items-center gap-1.5">
      <span className={cn("size-2.5 shrink-0 rounded-full", className)} />
      {label}
    </li>
  );
}
