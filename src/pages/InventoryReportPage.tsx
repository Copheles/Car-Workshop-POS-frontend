import { useMemo } from "react";
import { useTranslation } from "react-i18next";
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
import { StockStatusBadge } from "@/components/shared/pos/StockStatusBadge";
import { TableSkeleton } from "@/components/shared/pos/TableSkeleton";
import { useAppliedSearch } from "@/hooks/useAppliedSearch";
import { useUrlEnumParam, useUrlLimit, useUrlPage } from "@/hooks/useUrlQuery";
import { useInventoryBalance } from "@/hooks/useStock";
import { formatMoney } from "@/lib/format";
import {
  STOCK_STATUS_FILTERS,
  stockStatusToApi,
  type StockStatusFilter,
} from "@/lib/listFilters";
import { getTotalCount, getTotalPages } from "@/lib/pagination";
import { PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/queryConfig";

export function InventoryReportPage() {
  const { t } = useTranslation();
  const {
    searchInput,
    setSearchInput,
    appliedSearch,
    submitSearch,
    resetSearch,
  } = useAppliedSearch();
  const [page, setPage] = useUrlPage();
  const [limit, setLimit] = useUrlLimit(PAGE_SIZE.stock, PAGE_SIZE_OPTIONS.stock);
  const [stockFilter, setStockFilter] = useUrlEnumParam<StockStatusFilter>(
    "stock",
    "ALL",
    STOCK_STATUS_FILTERS,
  );

  const balanceParams = useMemo(
    () => ({
      search: appliedSearch || undefined,
      stockStatus: stockStatusToApi(stockFilter),
      page,
      limit,
      sortBy: "name" as const,
      sortOrder: "asc" as const,
    }),
    [appliedSearch, stockFilter, page, limit],
  );

  const query = useInventoryBalance(balanceParams);

  const rows = query.data?.items ?? [];
  const summary = query.data?.summary;
  const totalPages = getTotalPages(query.data);

  return (
    <PosPageShell>
      <PageHeader
        title={t("pos.modules.inventoryReport")}
        description={t("pos.inventoryReport.description")}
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

      <PosToolbar>
        <PosToolbarGroup>
          <PosSearchBar
            value={searchInput}
            onChange={setSearchInput}
            onSubmit={submitSearch}
            onClear={resetSearch}
            placeholder={t("pos.stock.searchPlaceholder")}
            className="w-full min-w-0 max-w-none lg:col-span-2"
          />
          <PosFilterSelect
            value={stockFilter}
            options={STOCK_STATUS_FILTERS}
            onChange={setStockFilter}
            ariaLabel={t("pos.stock.status")}
            getLabel={(value) => t(`pos.filters.stock.${value}`)}
          />
        </PosToolbarGroup>
      </PosToolbar>

      {query.isLoading && !query.data && <TableSkeleton rows={8} cols={6} />}
      {query.isError && <ErrorState />}
      {!query.isLoading && rows.length === 0 && (
        <EmptyState message={t("pos.inventoryReport.empty")} />
      )}

      {!query.isLoading && rows.length > 0 && (
        <>
          <PosRecordCardList>
            {rows.map((row) => (
              <PosRecordCard
                key={row.productId}
                title={row.name}
                subtitle={row.code}
                fields={[
                  {
                    label: t("pos.stock.category"),
                    value: row.subCategory?.name ?? row.topCategory?.name,
                  },
                  { label: t("pos.stock.qty"), value: row.stockQty },
                  {
                    label: t("pos.stock.price"),
                    value: formatMoney(row.sellingPrice),
                  },
                  {
                    label: t("pos.stock.status"),
                    value: <StockStatusBadge status={row.stockStatus} />,
                  },
                ]}
              />
            ))}
          </PosRecordCardList>

          <PosDataTable className="hidden md:block">
            <PosTable>
              <PosTableHead>
                <tr>
                  <PosTableHeaderCell>{t("pos.stock.product")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.stock.code")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.stock.category")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.stock.qty")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.stock.price")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.stock.status")}</PosTableHeaderCell>
                </tr>
              </PosTableHead>
              <PosTableBody>
                {rows.map((row) => (
                  <PosTableRow key={row.productId}>
                    <PosTableCell className="font-medium">{row.name}</PosTableCell>
                    <PosTableCell>{row.code}</PosTableCell>
                    <PosTableCell>
                      {row.subCategory?.name ?? row.topCategory?.name ?? "-"}
                    </PosTableCell>
                    <PosTableCell>{row.stockQty}</PosTableCell>
                    <PosTableCell>{formatMoney(row.sellingPrice)}</PosTableCell>
                    <PosTableCell>
                      <StockStatusBadge status={row.stockStatus} />
                    </PosTableCell>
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
    </PosPageShell>
  );
}
