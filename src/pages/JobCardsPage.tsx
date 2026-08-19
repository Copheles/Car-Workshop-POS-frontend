import { useCallback, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DateRangeErrorHint } from "@/components/shared/pos/DateRangeErrorHint";
import {
  JobCardStatusBadge,
  jobCardStatusBorderClass,
} from "@/components/shared/pos/JobCardStatusBadge";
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
import { PosFilterSegments } from "@/components/shared/pos/PosFilterSegments";
import { PosFilterSelect } from "@/components/shared/pos/PosFilterSelect";
import { PosPagination } from "@/components/shared/pos/PosPagination";
import { PosSearchBar } from "@/components/shared/pos/PosSearchBar";
import { PosToolbar, PosToolbarGroup } from "@/components/shared/pos/PosToolbar";
import { JobCardIntakeForm } from "@/components/job-cards/JobCardIntakeForm";
import { TableSkeleton } from "@/components/shared/pos/TableSkeleton";
import { useAppliedSearch } from "@/hooks/useAppliedSearch";
import { useUrlDateRangeParams } from "@/hooks/useUrlDateRangeParams";
import {
  useUrlEnumParam,
  useUrlLimit,
  useUrlPage,
} from "@/hooks/useUrlQuery";
import { useJobCardMutations, useJobCards } from "@/hooks/useJobCards";
import { formatDateTime, formatMoney } from "@/lib/format";
import { getTotalCount, getTotalPages } from "@/lib/pagination";
import { PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/queryConfig";
import { resetUrlPage, writeUrlString } from "@/lib/urlQuery";
import { cn } from "@/lib/utils";
import type { JobCard, JobCardIntakeInput, JobCardStatus } from "@/types/api";
import type { JobCardFormValues } from "@/validation/jobCard.validation";

const QUEUE_FILTERS = ["all", "open", "invoiced"] as const;
type QueueFilter = (typeof QUEUE_FILTERS)[number];

const DETAIL_STATUS_FILTERS = [
  "ALL",
  "OPEN",
  "IN_PROGRESS",
  "WAITING_PARTS",
  "COMPLETED",
  "CANCELLED",
] as const;
type DetailStatusFilter = (typeof DETAIL_STATUS_FILTERS)[number];

function truncateText(text: string, max = 72): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) {
    return trimmed;
  }
  return `${trimmed.slice(0, max)}…`;
}

export function JobCardsPage() {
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
  const [queueFilter] = useUrlEnumParam<QueueFilter>(
    "queue",
    "all",
    QUEUE_FILTERS,
  );
  const [statusFilter, setStatusFilter] = useUrlEnumParam<DetailStatusFilter>(
    "status",
    "ALL",
    DETAIL_STATUS_FILTERS,
  );
  const [formOpen, setFormOpen] = useState(false);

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

  const handleQueueChange = useCallback(
    (value: QueueFilter) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        writeUrlString(next, "queue", value, "all");
        if (value !== "all") {
          next.delete("status");
        }
        resetUrlPage(next);
        return next;
      });
    },
    [setSearchParams],
  );

  const query = useJobCards(
    {
      search: appliedSearch || undefined,
      queue: queueFilter,
      status:
        queueFilter === "all" && statusFilter !== "ALL"
          ? (statusFilter as JobCardStatus)
          : undefined,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      historyOnly: false,
      page,
      limit,
    },
    { enabled: dateRangeValid },
  );
  const { create, createIntake } = useJobCardMutations();

  const rows = query.data?.items ?? [];
  const totalPages = getTotalPages(query.data);

  function resetFilters() {
    resetSearch();
    setSearchInput("");
    clearFromDate();
    clearToDate();
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("q");
      next.delete("from");
      next.delete("to");
      next.delete("queue");
      next.delete("status");
      resetUrlPage(next);
      return next;
    });
  }

  function openJobCard(id: string) {
    navigate(`/job-cards/${id}`);
  }

  return (
    <PosPageShell>
      <PageHeader
        title={t("pos.modules.jobCards")}
        description={t("pos.jobCards.description")}
        action={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="size-4" />
            {t("pos.jobCards.add")}
          </Button>
        }
      />

      <PosToolbar className="lg:flex-nowrap lg:items-end">
        <PosToolbarGroup className="grid w-full gap-3 sm:grid-cols-2 lg:flex lg:flex-row lg:flex-nowrap lg:items-end lg:gap-3">
          <PosSearchBar
            value={searchInput}
            onChange={setSearchInput}
            onSubmit={submitSearch}
            onClear={resetSearch}
            placeholder={t("pos.jobCards.searchPlaceholder")}
            className="min-w-0 w-full flex-1 lg:max-w-none sm:col-span-2 lg:col-auto"
          />
          <PosFilterSegments
            value={queueFilter}
            options={QUEUE_FILTERS}
            onChange={handleQueueChange}
            ariaLabel={t("pos.jobCards.statusLabel")}
            getLabel={(value) => {
              if (value === "all") return t("pos.jobCards.filterAll");
              if (value === "open") return t("pos.jobCards.filterOpen");
              return t("pos.jobCards.filterInvoiced");
            }}
          />
          {queueFilter === "all" && (
            <PosFilterSelect
              value={statusFilter}
              options={DETAIL_STATUS_FILTERS}
              onChange={setStatusFilter}
              ariaLabel={t("pos.jobCards.statusLabel")}
              className="w-full shrink-0 sm:w-52 lg:w-44"
              getLabel={(value) =>
                value === "ALL"
                  ? t("pos.filters.stock.ALL")
                  : t(`pos.jobCards.status.${value}`)
              }
            />
          )}
          <Input
            type="date"
            aria-label={t("pos.reports.from")}
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
            className="h-9 w-full shrink-0 sm:w-auto lg:w-[11rem]"
          />
          <Input
            type="date"
            aria-label={t("pos.reports.to")}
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

      {query.isLoading && !query.data && <TableSkeleton />}
      {query.isError && <ErrorState />}
      {!query.isLoading && rows.length === 0 && (
        <EmptyState message={t("pos.jobCards.empty")} />
      )}

      {!query.isLoading && rows.length > 0 && (
        <>
          <PosRecordCardList>
            {rows.map((row) => (
              <JobCardMobileCard
                key={row.id}
                row={row}
                onOpen={() => openJobCard(row.id)}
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
                  <PosTableRow
                    key={row.id}
                    className="cursor-pointer hover:bg-muted/40"
                    onClick={() => openJobCard(row.id)}
                  >
                    <PosTableCell className="font-semibold text-primary">
                      {row.jobNumber}
                    </PosTableCell>
                    <PosTableCell>
                      <span className="block font-medium">{row.customer.name}</span>
                      {row.complaint.trim() && (
                        <span className="mt-0.5 block max-w-xs truncate text-xs text-muted-foreground">
                          {truncateText(row.complaint)}
                        </span>
                      )}
                    </PosTableCell>
                    <PosTableCell>
                      {row.vehicle.plateNumber}
                      <span className="block text-xs text-muted-foreground">
                        {row.vehicle.make} {row.vehicle.model}
                      </span>
                    </PosTableCell>
                    <PosTableCell>
                      <JobCardStatusBadge status={row.status} />
                    </PosTableCell>
                    <PosTableCell className="font-medium tabular-nums">
                      {formatMoney(row.netTotal)}
                    </PosTableCell>
                    <PosTableCell>{formatDateTime(row.openedAt)}</PosTableCell>
                    <PosTableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(event) => {
                          event.stopPropagation();
                          openJobCard(row.id);
                        }}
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

      {formOpen && (
        <JobCardIntakeForm
          isPending={create.isPending || createIntake.isPending}
          error={createIntake.error ?? create.error}
          onClose={() => setFormOpen(false)}
          onSubmitIntake={(values: JobCardIntakeInput) => {
            createIntake.mutate(values, {
              onSuccess: (job) => {
                setFormOpen(false);
                navigate(`/job-cards/${job.id}`);
              },
            });
          }}
          onSubmitExisting={(values: JobCardFormValues) => {
            create.mutate(
              {
                customerId: values.customerId,
                vehicleId: values.vehicleId,
                complaint: values.complaint,
                diagnosis: values.diagnosis?.trim() || null,
                notes: values.notes?.trim() || null,
                odometerIn:
                  values.odometerIn && values.odometerIn > 0
                    ? values.odometerIn
                    : null,
              },
              {
                onSuccess: (job) => {
                  setFormOpen(false);
                  navigate(`/job-cards/${job.id}`);
                },
              },
            );
          }}
        />
      )}
    </PosPageShell>
  );
}

function JobCardMobileCard({
  row,
  onOpen,
}: {
  row: JobCard;
  onOpen: () => void;
}) {
  const { t } = useTranslation();

  return (
    <PosRecordCard
      className={cn(
        "border-l-4",
        jobCardStatusBorderClass(row.status),
      )}
      title={row.jobNumber}
      subtitle={row.customer.name}
      trailing={
        <div className="flex flex-col items-end gap-1.5">
          <JobCardStatusBadge status={row.status} />
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {formatMoney(row.netTotal)}
          </span>
        </div>
      }
      fields={[
        {
          label: t("pos.jobCards.vehicle"),
          value: `${row.vehicle.plateNumber} · ${row.vehicle.make} ${row.vehicle.model}`,
        },
        ...(row.complaint.trim()
          ? [
              {
                label: t("pos.jobCards.complaint"),
                value: truncateText(row.complaint, 96),
              },
            ]
          : []),
        {
          label: t("pos.jobCards.openedAt"),
          value: formatDateTime(row.openedAt),
        },
      ]}
      actions={
        <Button size="sm" variant="outline" onClick={onOpen}>
          {t("pos.jobCards.view")}
        </Button>
      }
    />
  );
}

