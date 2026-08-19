import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PackageMinus, PackagePlus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  EmptyState,
  ErrorState,
  PageHeader,
} from "@/components/shared/PageStates";
import {
  PosDataTable,
  PosTable,
  PosTableBody,
  PosTableCell,
  PosTableHead,
  PosTableHeaderCell,
  PosTableRow,
} from "@/components/shared/pos/PosDataTable";
import { PosPageShell } from "@/components/shared/pos/PosPageShell";
import { PosPagination } from "@/components/shared/pos/PosPagination";
import {
  PosRecordCard,
  PosRecordCardList,
} from "@/components/shared/pos/PosRecordCard";
import { PosSearchBar } from "@/components/shared/pos/PosSearchBar";
import {
  PosSummaryCard,
  PosSummaryCards,
} from "@/components/shared/pos/PosSummaryCards";
import { PosToolbar, PosToolbarGroup } from "@/components/shared/pos/PosToolbar";
import { PosFilterSelect } from "@/components/shared/pos/PosFilterSelect";
import { TableSkeleton } from "@/components/shared/pos/TableSkeleton";
import { RestockModal } from "@/components/shared/pos/RestockModal";
import { StockOutModal } from "@/components/shared/pos/StockOutModal";
import { useAppliedSearch } from "@/hooks/useAppliedSearch";
import { useAuth } from "@/hooks/useAuth";
import { DateRangeErrorHint } from "@/components/shared/pos/DateRangeErrorHint";
import { useUrlDateRangeParams } from "@/hooks/useUrlDateRangeParams";
import {
  useUrlEnumParam,
  useUrlLimit,
  useUrlPage,
} from "@/hooks/useUrlQuery";
import { useInventoryBalance, useStockMovements } from "@/hooks/useStock";
import { formatDate, formatMoney } from "@/lib/format";
import { getTotalCount, getTotalPages } from "@/lib/pagination";
import { PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/queryConfig";
import { resetUrlPage } from "@/lib/urlQuery";

const MOVEMENT_FILTERS = ["ALL", "INTAKE"] as const;
type MovementFilter = (typeof MOVEMENT_FILTERS)[number];

export function StockPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [, setSearchParams] = useSearchParams();
  const {
    searchInput,
    setSearchInput,
    appliedSearch,
    submitSearch,
    resetSearch,
  } = useAppliedSearch();
  const [page, setPage] = useUrlPage();
  const [limit, setLimit] = useUrlLimit(PAGE_SIZE.stock, PAGE_SIZE_OPTIONS.stock);
  const {
    fromDate,
    toDate,
    setFromDate,
    setToDate,
    clearFromDate,
    clearToDate,
    dateRangeValid,
    dateRangeError,
  } = useUrlDateRangeParams();
  const [movementFilter, setMovementFilter] = useUrlEnumParam<MovementFilter>(
    "scope",
    "ALL",
    MOVEMENT_FILTERS,
  );
  const [restockOpen, setRestockOpen] = useState(false);
  const [stockOutOpen, setStockOutOpen] = useState(false);

  const summaryQuery = useInventoryBalance({
    page: 1,
    limit: 1,
    sortBy: "name",
    sortOrder: "asc",
  });
  const summary = summaryQuery.data?.summary;

  const query = useStockMovements(
    {
      search: appliedSearch || undefined,
      intakeOnly: movementFilter === "INTAKE" ? true : undefined,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      page,
      limit,
    },
    { enabled: dateRangeValid },
  );

  const rows = query.data?.items ?? [];
  const totalPages = getTotalPages(query.data);

  function resetFilters() {
    setSearchInput("");
    clearFromDate();
    clearToDate();
    setMovementFilter("ALL");
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("q");
      next.delete("from");
      next.delete("to");
      next.delete("scope");
      resetUrlPage(next);
      return next;
    });
  }

  return (
    <PosPageShell>
      <PageHeader
        title={t("pos.modules.stockList")}
        description={t("pos.stock.historyDescription")}
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => navigate("/products/create")}
            >
              <Plus className="size-4" />
              {t("pos.settings.addProduct")}
            </Button>
            {isAdmin && (
              <>
                <Button variant="outline" onClick={() => setStockOutOpen(true)}>
                  <PackageMinus className="size-4" />
                  {t("pos.stock.stockOut")}
                </Button>
                <Button onClick={() => setRestockOpen(true)}>
                  <PackagePlus className="size-4" />
                  {t("pos.stock.restock")}
                </Button>
              </>
            )}
          </div>
        }
      />

      {summary && (
        <PosSummaryCards>
          <PosSummaryCard
            label={t("pos.stock.totalProducts")}
            value={summary.totalProducts}
          />
          <PosSummaryCard
            label={t("pos.stock.totalQty")}
            value={summary.totalStockQty}
          />
          <PosSummaryCard
            label={t("pos.stock.lowStock")}
            value={summary.lowStockCount}
          />
          <PosSummaryCard
            label={t("pos.stock.outOfStock")}
            value={summary.outOfStockCount}
            accent
          />
        </PosSummaryCards>
      )}

      <div>
        <h2 className="mb-3 text-lg font-bold text-foreground">
          {t("pos.stock.movementHistory")}
        </h2>
        <PosToolbar className="lg:flex-nowrap lg:items-end">
          <PosToolbarGroup className="grid w-full gap-3 sm:grid-cols-2 lg:flex lg:flex-row lg:flex-nowrap lg:items-end lg:gap-3">
            <PosSearchBar
              value={searchInput}
              onChange={setSearchInput}
              onSubmit={submitSearch}
              onClear={resetSearch}
              placeholder={t("pos.stock.searchPlaceholder")}
              className="min-w-0 w-full flex-1 lg:max-w-none sm:col-span-2 lg:col-auto"
            />
            <PosFilterSelect
              value={movementFilter}
              options={MOVEMENT_FILTERS}
              onChange={setMovementFilter}
              ariaLabel={t("pos.stock.movementScope")}
              className="w-full shrink-0 sm:w-52 lg:w-44"
              getLabel={(value) =>
                value === "ALL"
                  ? t("pos.stock.allMovements")
                  : t("pos.stock.intakeOnly")
              }
            />
            <Input
              type="date"
              aria-label={t("pos.stock.dateFrom")}
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              className="h-9 w-full shrink-0 sm:w-auto lg:w-[11rem]"
            />
            <Input
              type="date"
              aria-label={t("pos.stock.dateTo")}
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
              className="h-9 w-full shrink-0 sm:w-auto lg:w-[11rem]"
            />
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 sm:col-span-2 lg:col-auto lg:ml-auto"
              onClick={resetFilters}
            >
              {t("pos.common.reset")}
            </Button>
          </PosToolbarGroup>
        </PosToolbar>
        <DateRangeErrorHint message={dateRangeError} />
      </div>

      {query.isLoading && !query.data && <TableSkeleton rows={8} cols={8} />}
      {query.isError && <ErrorState />}
      {!query.isLoading && rows.length === 0 && (
        <EmptyState message={t("pos.stock.noMovements")} />
      )}

      {!query.isLoading && rows.length > 0 && (
        <>
          <PosRecordCardList>
            {rows.map((row) => (
              <PosRecordCard
                key={row.id}
                title={row.product?.name ?? row.productName ?? "-"}
                subtitle={row.product?.code ?? row.productCode ?? undefined}
                fields={[
                  {
                    label: t("pos.stock.purchaseDate"),
                    value: formatDate(row.purchaseDate),
                  },
                  {
                    label: t("pos.stock.movementType"),
                    value: row.type,
                  },
                  { label: t("pos.stock.qty"), value: row.quantity },
                  {
                    label: t("pos.stock.buyPrice"),
                    value: row.buyPrice == null ? null : formatMoney(row.buyPrice),
                  },
                  {
                    label: t("pos.stock.supplier"),
                    value: row.supplier?.name ?? null,
                  },
                  { label: t("pos.stock.by"), value: row.createdBy?.username ?? null },
                  { label: t("pos.members.note"), value: row.note || null },
                ]}
              />
            ))}
          </PosRecordCardList>

          <PosDataTable className="hidden md:block">
            <PosTable>
              <PosTableHead>
                <tr>
                  <PosTableHeaderCell>{t("pos.stock.purchaseDate")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.stock.product")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.stock.movementType")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.stock.qty")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.stock.buyPrice")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.stock.supplier")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.members.note")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.stock.by")}</PosTableHeaderCell>
                </tr>
              </PosTableHead>
              <PosTableBody>
                {rows.map((row) => (
                  <PosTableRow key={row.id}>
                    <PosTableCell>{formatDate(row.purchaseDate)}</PosTableCell>
                    <PosTableCell className="font-medium">
                      <span className="block">
                        {row.product?.name ?? row.productName ?? "-"}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {row.product?.code ?? row.productCode ?? ""}
                      </span>
                    </PosTableCell>
                    <PosTableCell>{row.type}</PosTableCell>
                    <PosTableCell>{row.quantity}</PosTableCell>
                    <PosTableCell>
                      {row.buyPrice == null ? "-" : formatMoney(row.buyPrice)}
                    </PosTableCell>
                    <PosTableCell>{row.supplier?.name ?? "-"}</PosTableCell>
                    <PosTableCell className="max-w-[16rem] truncate">
                      {row.note || "-"}
                    </PosTableCell>
                    <PosTableCell>{row.createdBy?.username ?? "-"}</PosTableCell>
                  </PosTableRow>
                ))}
              </PosTableBody>
            </PosTable>
          </PosDataTable>
        </>
      )}

      <PosPagination
        page={page}
        totalPages={totalPages}
        total={getTotalCount(query.data)}
        limit={limit}
        pageSizeOptions={PAGE_SIZE_OPTIONS.stock}
        onPageChange={setPage}
        onPageSizeChange={setLimit}
      />

      {isAdmin && restockOpen && (
        <RestockModal onClose={() => setRestockOpen(false)} />
      )}
      {isAdmin && stockOutOpen && (
        <StockOutModal onClose={() => setStockOutOpen(false)} />
      )}
    </PosPageShell>
  );
}
