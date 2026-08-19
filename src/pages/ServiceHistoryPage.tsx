import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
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
import {
  PosRecordCard,
  PosRecordCardList,
} from "@/components/shared/pos/PosRecordCard";
import { PosFilterSelect } from "@/components/shared/pos/PosFilterSelect";
import { PosPagination } from "@/components/shared/pos/PosPagination";
import { PosSearchBar } from "@/components/shared/pos/PosSearchBar";
import {
  PosToolbar,
  PosToolbarActions,
  PosToolbarGroup,
} from "@/components/shared/pos/PosToolbar";
import { TableSkeleton } from "@/components/shared/pos/TableSkeleton";
import { useAppliedSearch } from "@/hooks/useAppliedSearch";
import { DateRangeErrorHint } from "@/components/shared/pos/DateRangeErrorHint";
import { useUrlDateRangeParams } from "@/hooks/useUrlDateRangeParams";
import {
  useUrlEnumParam,
  useUrlLimit,
  useUrlPage,
} from "@/hooks/useUrlQuery";
import { useJobCards } from "@/hooks/useJobCards";
import { formatDateTime, formatMoney } from "@/lib/format";
import { getTotalCount, getTotalPages } from "@/lib/pagination";
import { PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/queryConfig";
import { resetUrlPage } from "@/lib/urlQuery";
import { useSearchParams } from "react-router-dom";
import type { JobCardStatus } from "@/types/api";

const HISTORY_STATUS_FILTERS = [
  "ALL",
  "COMPLETED",
  "INVOICED",
  "CANCELLED",
] as const;

type HistoryStatusFilter = (typeof HISTORY_STATUS_FILTERS)[number];

export function ServiceHistoryPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [, setSearchParams] = useSearchParams();
  const {
    searchInput,
    setSearchInput,
    appliedSearch,
    submitSearch,
    resetSearch,
  } = useAppliedSearch();
  const [page, setPage] = useUrlPage();
  const [limit, setLimit] = useUrlLimit(
    PAGE_SIZE.jobCards,
    PAGE_SIZE_OPTIONS.jobCards,
  );
  const [statusFilter, setStatusFilter] = useUrlEnumParam<HistoryStatusFilter>(
    "status",
    "ALL",
    HISTORY_STATUS_FILTERS,
  );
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

  const query = useJobCards(
    {
      search: appliedSearch || undefined,
      status:
        statusFilter === "ALL" ? undefined : (statusFilter as JobCardStatus),
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      historyOnly: true,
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
    setStatusFilter("ALL");
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("q");
      next.delete("from");
      next.delete("to");
      next.delete("status");
      resetUrlPage(next);
      return next;
    });
  }

  return (
    <PosPageShell>
      <PageHeader
        title={t("pos.modules.serviceHistory")}
        description={t("pos.serviceHistory.description")}
      />

      <PosToolbar>
        <PosToolbarGroup>
          <PosSearchBar
            value={searchInput}
            onChange={setSearchInput}
            onSubmit={submitSearch}
            onClear={resetSearch}
            placeholder={t("pos.serviceHistory.searchPlaceholder")}
            className="w-full min-w-0 max-w-none lg:col-span-2"
          />
          <PosFilterSelect
            value={statusFilter}
            options={HISTORY_STATUS_FILTERS}
            onChange={setStatusFilter}
            ariaLabel={t("pos.jobCards.statusLabel")}
            getLabel={(value) =>
              value === "ALL"
                ? t("pos.filters.stock.ALL")
                : t(`pos.jobCards.status.${value}`)
            }
          />
          <Input
            type="date"
            aria-label={t("pos.reports.from")}
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
          />
          <Input
            type="date"
            aria-label={t("pos.reports.to")}
            value={toDate}
            onChange={(event) => setToDate(event.target.value)}
          />
        </PosToolbarGroup>
        <PosToolbarActions>
          <Button variant="outline" size="sm" onClick={resetFilters}>
            {t("pos.common.reset")}
          </Button>
        </PosToolbarActions>
      </PosToolbar>
      <DateRangeErrorHint message={dateRangeError} />

      {query.isLoading && !query.data && <TableSkeleton />}
      {query.isError && <ErrorState />}
      {!query.isLoading && rows.length === 0 && (
        <EmptyState message={t("pos.serviceHistory.empty")} />
      )}

      {!query.isLoading && rows.length > 0 && (
        <>
          <PosRecordCardList>
            {rows.map((row) => (
              <PosRecordCard
                key={row.id}
                title={row.jobNumber}
                subtitle={row.customer.name}
                fields={[
                  {
                    label: t("pos.jobCards.vehicle"),
                    value: row.vehicle.plateNumber,
                  },
                  {
                    label: t("pos.jobCards.statusLabel"),
                    value: t(`pos.jobCards.status.${row.status}`),
                  },
                  {
                    label: t("pos.jobCards.total"),
                    value: formatMoney(row.netTotal),
                  },
                  {
                    label: t("pos.jobCards.openedAt"),
                    value: formatDateTime(row.openedAt),
                  },
                ]}
                actions={
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(`/job-cards/${row.id}`)}
                  >
                    {t("pos.jobCards.view")}
                  </Button>
                }
              />
            ))}
          </PosRecordCardList>

          <PosDataTable className="hidden md:block">
            <PosTable>
              <PosTableHead>
                <tr>
                  <PosTableHeaderCell>{t("pos.jobCards.jobNumber")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.jobCards.customer")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.jobCards.vehicle")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.jobCards.statusLabel")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.jobCards.total")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.jobCards.openedAt")}</PosTableHeaderCell>
                  <PosTableHeaderCell />
                </tr>
              </PosTableHead>
              <PosTableBody>
                {rows.map((row) => (
                  <PosTableRow key={row.id}>
                    <PosTableCell className="font-medium">{row.jobNumber}</PosTableCell>
                    <PosTableCell>{row.customer.name}</PosTableCell>
                    <PosTableCell>{row.vehicle.plateNumber}</PosTableCell>
                    <PosTableCell>
                      {t(`pos.jobCards.status.${row.status}`)}
                    </PosTableCell>
                    <PosTableCell>{formatMoney(row.netTotal)}</PosTableCell>
                    <PosTableCell>{formatDateTime(row.openedAt)}</PosTableCell>
                    <PosTableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/job-cards/${row.id}`)}
                      >
                        {t("pos.jobCards.view")}
                      </Button>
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
        pageSizeOptions={PAGE_SIZE_OPTIONS.jobCards}
        onPageChange={setPage}
        onPageSizeChange={setLimit}
      />
    </PosPageShell>
  );
}
