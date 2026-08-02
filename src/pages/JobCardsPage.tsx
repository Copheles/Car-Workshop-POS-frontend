import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { ApiErrorAlert } from "@/components/forms/ApiErrorAlert";
import { FormTextField } from "@/components/forms/FormTextField";
import { FormTextareaField } from "@/components/forms/FormTextareaField";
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
import { PosModal } from "@/components/shared/pos/PosModal";
import { PosPageShell } from "@/components/shared/pos/PosPageShell";
import {
  PosRecordCard,
  PosRecordCardList,
} from "@/components/shared/pos/PosRecordCard";
import { PosFilterSelect } from "@/components/shared/pos/PosFilterSelect";
import { PosPagination } from "@/components/shared/pos/PosPagination";
import { PosSearchBar } from "@/components/shared/pos/PosSearchBar";
import { PosToolbar, PosToolbarGroup } from "@/components/shared/pos/PosToolbar";
import { CustomerCombobox } from "@/components/shared/pos/CustomerCombobox";
import {
  VehicleCombobox,
  vehicleLabel,
} from "@/components/shared/pos/VehicleCombobox";
import { TableSkeleton } from "@/components/shared/pos/TableSkeleton";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAppliedSearch } from "@/hooks/useAppliedSearch";
import {
  useUrlEnumParam,
  useUrlLimit,
  useUrlPage,
} from "@/hooks/useUrlQuery";
import { useJobCardMutations, useJobCards } from "@/hooks/useJobCards";
import { formatDateTime, formatMoney } from "@/lib/format";
import { PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/queryConfig";
import type { JobCardStatus } from "@/types/api";
import {
  getJobCardSchema,
  type JobCardFormValues,
} from "@/validation/jobCard.validation";

const JOB_STATUS_FILTERS = [
  "ALL",
  "OPEN",
  "IN_PROGRESS",
  "WAITING_PARTS",
  "COMPLETED",
  "INVOICED",
  "CANCELLED",
] as const;

type JobStatusFilter = (typeof JOB_STATUS_FILTERS)[number];

export function JobCardsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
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
  const [statusFilter, setStatusFilter] = useUrlEnumParam<JobStatusFilter>(
    "status",
    "ALL",
    JOB_STATUS_FILTERS,
  );
  const [formOpen, setFormOpen] = useState(false);

  const query = useJobCards({
    search: appliedSearch || undefined,
    status:
      statusFilter === "ALL" ? undefined : (statusFilter as JobCardStatus),
    historyOnly: false,
    page,
    limit,
  });
  const { create } = useJobCardMutations();

  const rows = query.data?.items ?? [];
  const totalPages = query.data?.meta.totalPages ?? 1;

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

      <PosToolbar>
        <PosToolbarGroup>
          <PosSearchBar
            value={searchInput}
            onChange={setSearchInput}
            onSubmit={submitSearch}
            onClear={resetSearch}
            placeholder={t("pos.jobCards.searchPlaceholder")}
            className="w-full min-w-0 max-w-none lg:col-span-2"
          />
          <PosFilterSelect
            value={statusFilter}
            options={JOB_STATUS_FILTERS}
            onChange={setStatusFilter}
            ariaLabel={t("pos.jobCards.statusLabel")}
            getLabel={(value) =>
              value === "ALL"
                ? t("pos.filters.stock.ALL")
                : t(`pos.jobCards.status.${value}`)
            }
          />
        </PosToolbarGroup>
      </PosToolbar>

      {query.isLoading && !query.data && <TableSkeleton />}
      {query.isError && <ErrorState />}
      {!query.isLoading && rows.length === 0 && (
        <EmptyState message={t("pos.jobCards.empty")} />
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
                    value: `${row.vehicle.plateNumber} · ${row.vehicle.make} ${row.vehicle.model}`,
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
                    <PosTableCell>
                      {row.vehicle.plateNumber}
                      <span className="block text-xs text-muted-foreground">
                        {row.vehicle.make} {row.vehicle.model}
                      </span>
                    </PosTableCell>
                    <PosTableCell>{t(`pos.jobCards.status.${row.status}`)}</PosTableCell>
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
        total={query.data?.meta.total}
        limit={limit}
        pageSizeOptions={PAGE_SIZE_OPTIONS.jobCards}
        onPageChange={setPage}
        onPageSizeChange={setLimit}
      />

      {formOpen && (
        <CreateJobCardModal
          isPending={create.isPending}
          error={create.error}
          onClose={() => setFormOpen(false)}
          onSubmit={(values) => {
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

function CreateJobCardModal({
  isPending,
  error,
  onClose,
  onSubmit,
}: {
  isPending: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (values: JobCardFormValues) => void;
}) {
  const { t } = useTranslation();
  const schema = useMemo(() => getJobCardSchema(t), [t]);
  const [customerLabel, setCustomerLabel] = useState("");
  const [vehicleSelectedLabel, setVehicleSelectedLabel] = useState("");
  const form = useForm<JobCardFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      customerId: "",
      vehicleId: "",
      complaint: "",
      diagnosis: "",
      notes: "",
      odometerIn: 0,
    },
  });

  const customerId = form.watch("customerId");

  return (
    <PosModal
      title={t("pos.jobCards.add")}
      onClose={onClose}
      closeLabel={t("pos.common.close")}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <FormField
            control={form.control}
            name="customerId"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold text-muted-foreground">
                  {t("pos.jobCards.customer")}
                </FormLabel>
                <FormControl>
                  <CustomerCombobox
                    value={field.value}
                    selectedLabel={customerLabel}
                    onChange={(id, customer) => {
                      field.onChange(id);
                      setCustomerLabel(
                        customer
                          ? `${customer.name}${customer.phone ? ` (${customer.phone})` : ""}`
                          : "",
                      );
                      form.setValue("vehicleId", "");
                      setVehicleSelectedLabel("");
                    }}
                    placeholder={t("pos.jobCards.selectCustomer")}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="vehicleId"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold text-muted-foreground">
                  {t("pos.jobCards.vehicle")}
                </FormLabel>
                <FormControl>
                  <VehicleCombobox
                    value={field.value}
                    selectedLabel={vehicleSelectedLabel}
                    customerId={customerId}
                    onChange={(id, vehicle) => {
                      field.onChange(id);
                      setVehicleSelectedLabel(
                        vehicle ? vehicleLabel(vehicle) : "",
                      );
                    }}
                    placeholder={t("pos.jobCards.selectVehicle")}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <FormTextareaField
            control={form.control}
            name="complaint"
            label={t("pos.jobCards.complaint")}
            rows={3}
          />
          <FormTextareaField
            control={form.control}
            name="diagnosis"
            label={t("pos.jobCards.diagnosis")}
            rows={2}
          />
          <FormTextField
            control={form.control}
            name="odometerIn"
            label={t("pos.jobCards.odometerIn")}
            type="number"
            min={0}
          />
          <FormTextareaField
            control={form.control}
            name="notes"
            label={t("pos.jobCards.notes")}
            rows={2}
          />
          <ApiErrorAlert error={error} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              {t("pos.common.cancel")}
            </Button>
            <Button type="submit" disabled={isPending}>
              {t("pos.common.save")}
            </Button>
          </div>
        </form>
      </Form>
    </PosModal>
  );
}
