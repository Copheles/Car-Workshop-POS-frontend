import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
import { DeleteConfirmModal } from "@/components/shared/pos/DeleteConfirmModal";
import { PosPageShell } from "@/components/shared/pos/PosPageShell";
import {
  PosRecordCard,
  PosRecordCardList,
} from "@/components/shared/pos/PosRecordCard";
import { PosPagination } from "@/components/shared/pos/PosPagination";
import { PosSearchBar } from "@/components/shared/pos/PosSearchBar";
import { PosToolbar } from "@/components/shared/pos/PosToolbar";
import { CustomerCombobox } from "@/components/shared/pos/CustomerCombobox";
import { TableSkeleton } from "@/components/shared/pos/TableSkeleton";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAppliedSearch } from "@/hooks/useAppliedSearch";
import { useUrlLimit, useUrlPage } from "@/hooks/useUrlQuery";
import { useVehicleMutations, useVehicles } from "@/hooks/useVehicles";
import { getTotalCount, getTotalPages } from "@/lib/pagination";
import { PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/queryConfig";
import type { Vehicle } from "@/types/api";
import {
  getVehicleSchema,
  type VehicleFormValues,
} from "@/validation/vehicle.validation";

export function VehiclesPage() {
  const { t } = useTranslation();
  const {
    searchInput,
    setSearchInput,
    appliedSearch,
    submitSearch,
    resetSearch,
  } = useAppliedSearch();
  const [page, setPage] = useUrlPage();
  const [limit, setLimit] = useUrlLimit(
    PAGE_SIZE.vehicles,
    PAGE_SIZE_OPTIONS.vehicles,
  );
  const [formOpen, setFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [deletingVehicle, setDeletingVehicle] = useState<Vehicle | null>(null);

  const query = useVehicles({
    search: appliedSearch || undefined,
    page,
    limit,
  });
  const { create, update, remove } = useVehicleMutations();

  const rows = query.data?.items ?? [];
  const totalPages = getTotalPages(query.data);

  function openCreate() {
    setEditingVehicle(null);
    setFormOpen(true);
  }

  function openEdit(vehicle: Vehicle) {
    setEditingVehicle(vehicle);
    setFormOpen(true);
  }

  function confirmDelete() {
    if (!deletingVehicle) return;
    remove.mutate(deletingVehicle.id, {
      onSuccess: () => setDeletingVehicle(null),
    });
  }

  return (
    <PosPageShell>
      <PageHeader
        title={t("pos.modules.vehicles")}
        description={t("pos.vehicles.description")}
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            {t("pos.vehicles.add")}
          </Button>
        }
      />

      <PosToolbar>
        <PosSearchBar
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={submitSearch}
          onClear={resetSearch}
          placeholder={t("pos.vehicles.searchPlaceholder")}
        />
      </PosToolbar>

      {query.isLoading && !query.data && <TableSkeleton />}
      {query.isError && <ErrorState />}
      {!query.isLoading && rows.length === 0 && (
        <EmptyState message={t("pos.vehicles.empty")} />
      )}

      {!query.isLoading && rows.length > 0 && (
        <>
          <PosRecordCardList>
            {rows.map((row) => (
              <PosRecordCard
                key={row.id}
                title={row.plateNumber}
                subtitle={`${row.make} ${row.model}`}
                fields={[
                  {
                    label: t("pos.vehicles.customer"),
                    value: row.customer.name,
                  },
                  {
                    label: t("pos.vehicles.year"),
                    value: row.year ?? null,
                  },
                  {
                    label: t("pos.vehicles.color"),
                    value: row.color,
                  },
                ]}
                actions={
                  <>
                    <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
                      {t("pos.common.edit")}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setDeletingVehicle(row)}
                    >
                      {t("pos.common.delete")}
                    </Button>
                  </>
                }
              />
            ))}
          </PosRecordCardList>

          <PosDataTable className="hidden md:block">
            <PosTable>
              <PosTableHead>
                <tr>
                  <PosTableHeaderCell>{t("pos.vehicles.plateNumber")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.vehicles.make")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.vehicles.model")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.vehicles.customer")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.vehicles.year")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.vehicles.color")}</PosTableHeaderCell>
                  <PosTableHeaderCell />
                </tr>
              </PosTableHead>
              <PosTableBody>
                {rows.map((row) => (
                  <PosTableRow key={row.id}>
                    <PosTableCell className="font-medium">{row.plateNumber}</PosTableCell>
                    <PosTableCell>{row.make}</PosTableCell>
                    <PosTableCell>{row.model}</PosTableCell>
                    <PosTableCell>
                      <span className="block">{row.customer.name}</span>
                      <span className="block text-xs text-muted-foreground">
                        {row.customer.phone ?? ""}
                      </span>
                    </PosTableCell>
                    <PosTableCell>{row.year ?? "-"}</PosTableCell>
                    <PosTableCell>{row.color ?? "-"}</PosTableCell>
                    <PosTableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setDeletingVehicle(row)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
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
        pageSizeOptions={PAGE_SIZE_OPTIONS.vehicles}
        onPageChange={setPage}
        onPageSizeChange={setLimit}
      />

      {formOpen && (
        <VehicleFormModal
          vehicle={editingVehicle}
          isPending={create.isPending || update.isPending}
          error={create.error || update.error}
          onClose={() => setFormOpen(false)}
          onSubmit={(values) => {
            const input = {
              customerId: values.customerId,
              plateNumber: values.plateNumber,
              make: values.make,
              model: values.model,
              year: values.year && values.year > 0 ? values.year : null,
              color: values.color?.trim() || null,
              vin: values.vin?.trim() || null,
              odometer:
                values.odometer && values.odometer > 0 ? values.odometer : null,
              note: values.note?.trim() || null,
            };
            if (editingVehicle) {
              update.mutate(
                { id: editingVehicle.id, input },
                { onSuccess: () => setFormOpen(false) },
              );
            } else {
              create.mutate(input, { onSuccess: () => setFormOpen(false) });
            }
          }}
        />
      )}

      {deletingVehicle && (
        <DeleteConfirmModal
          title={t("pos.vehicles.deleteTitle")}
          message={t("pos.vehicles.deleteConfirm", {
            name: deletingVehicle.plateNumber,
          })}
          confirmLabel={t("pos.common.delete")}
          cancelLabel={t("pos.common.cancel")}
          closeLabel={t("pos.common.close")}
          isPending={remove.isPending}
          onClose={() => setDeletingVehicle(null)}
          onConfirm={confirmDelete}
        />
      )}
    </PosPageShell>
  );
}

function VehicleFormModal({
  vehicle,
  isPending,
  error,
  onClose,
  onSubmit,
}: {
  vehicle: Vehicle | null;
  isPending: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (values: VehicleFormValues) => void;
}) {
  const { t } = useTranslation();
  const schema = useMemo(() => getVehicleSchema(t), [t]);
  const [customerLabel, setCustomerLabel] = useState(
    vehicle
      ? `${vehicle.customer.name}${vehicle.customer.phone ? ` (${vehicle.customer.phone})` : ""}`
      : "",
  );
  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      customerId: vehicle?.customerId ?? "",
      plateNumber: vehicle?.plateNumber ?? "",
      make: vehicle?.make ?? "",
      model: vehicle?.model ?? "",
      year: vehicle?.year ?? 0,
      color: vehicle?.color ?? "",
      vin: vehicle?.vin ?? "",
      odometer: vehicle?.odometer ?? 0,
      note: vehicle?.note ?? "",
    },
  });

  return (
    <PosModal
      title={vehicle ? t("pos.vehicles.edit") : t("pos.vehicles.add")}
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
                  {t("pos.vehicles.customer")}
                </FormLabel>
                <FormControl>
                  <CustomerCombobox
                    value={field.value}
                    selectedLabel={customerLabel}
                    onChange={(customerId, customer) => {
                      field.onChange(customerId);
                      setCustomerLabel(
                        customer
                          ? `${customer.name}${customer.phone ? ` (${customer.phone})` : ""}`
                          : "",
                      );
                    }}
                    placeholder={t("pos.vehicles.selectCustomer")}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />
          <FormTextField
            control={form.control}
            name="plateNumber"
            label={t("pos.vehicles.plateNumber")}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <FormTextField
              control={form.control}
              name="make"
              label={t("pos.vehicles.make")}
            />
            <FormTextField
              control={form.control}
              name="model"
              label={t("pos.vehicles.model")}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormTextField
              control={form.control}
              name="year"
              label={t("pos.vehicles.year")}
              type="number"
              min={0}
            />
            <FormTextField
              control={form.control}
              name="color"
              label={t("pos.vehicles.color")}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormTextField
              control={form.control}
              name="vin"
              label={t("pos.vehicles.vin")}
            />
            <FormTextField
              control={form.control}
              name="odometer"
              label={t("pos.vehicles.odometer")}
              type="number"
              min={0}
            />
          </div>
          <FormTextareaField
            control={form.control}
            name="note"
            label={t("pos.vehicles.note")}
            rows={3}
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
