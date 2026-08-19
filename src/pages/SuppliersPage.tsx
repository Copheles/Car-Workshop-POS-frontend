import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { ChevronDown, LayoutGrid, List, Pencil, Plus, Trash2, Truck } from "lucide-react";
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
import { PosFilterSelect } from "@/components/shared/pos/PosFilterSelect";
import { PosPagination } from "@/components/shared/pos/PosPagination";
import { PosSearchBar } from "@/components/shared/pos/PosSearchBar";
import { CardGridSkeleton, TableSkeleton } from "@/components/shared/pos/TableSkeleton";
import { useAppliedSearch } from "@/hooks/useAppliedSearch";
import { useUrlEnumParam, useUrlLimit, useUrlPage, useUrlStringParam } from "@/hooks/useUrlQuery";
import { useSupplierMutations, useSuppliers } from "@/hooks/useSuppliers";
import {
  CONTACT_FILTERS,
  contactFilterToApi,
  type ContactFilter,
} from "@/lib/listFilters";
import { getTotalCount, getTotalPages } from "@/lib/pagination";
import { PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/queryConfig";
import type { Supplier } from "@/types/api";
import {
  getSupplierSchema,
  type SupplierFormValues,
} from "@/validation/supplier.validation";
import { cn } from "@/lib/utils";

type ViewMode = "grid" | "list";

export function SuppliersPage() {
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
    PAGE_SIZE.members,
    PAGE_SIZE_OPTIONS.members,
  );
  const [contactFilter, setContactFilter] = useUrlEnumParam<ContactFilter>(
    "contact",
    "ALL",
    CONTACT_FILTERS,
  );
  const [viewRaw, setViewMode] = useUrlStringParam("view", "grid");
  const viewMode: ViewMode = viewRaw === "list" ? "list" : "grid";
  const [formOpen, setFormOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [deletingSupplier, setDeletingSupplier] = useState<Supplier | null>(null);

  const query = useSuppliers({
    search: appliedSearch || undefined,
    contact: contactFilterToApi(contactFilter),
    page,
    limit,
  });
  const { create, update, remove } = useSupplierMutations();

  const rows = query.data?.items ?? [];
  const totalPages = getTotalPages(query.data);

  function openCreate() {
    setEditingSupplier(null);
    setFormOpen(true);
  }

  function openEdit(supplier: Supplier) {
    setEditingSupplier(supplier);
    setFormOpen(true);
  }

  function requestDelete(supplier: Supplier) {
    setDeletingSupplier(supplier);
  }

  function confirmDelete() {
    if (!deletingSupplier) return;
    remove.mutate(deletingSupplier.id, {
      onSuccess: () => setDeletingSupplier(null),
    });
  }

  return (
    <PosPageShell>
      <PageHeader
        title={t("pos.modules.suppliers")}
        description={t("pos.suppliers.description")}
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            {t("pos.suppliers.add")}
          </Button>
        }
      />

      <div className="mb-4 rounded-xl border border-border/70 bg-card px-4 py-3 shadow-sm sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            {filtersOpen ? t("pos.suppliers.hideFilters") : t("pos.suppliers.showFilters")}
            <ChevronDown
              className={cn(
                "size-4 transition-transform duration-200",
                filtersOpen && "rotate-180",
              )}
            />
          </button>

          <div className="flex flex-col gap-3 sm:ml-auto sm:flex-row sm:items-center">
            <SupplierViewToggle
              viewMode={viewMode}
              onChange={(mode) => setViewMode(mode, { resetPage: false })}
            />
            <PosSearchBar
              value={searchInput}
              onChange={setSearchInput}
              onSubmit={submitSearch}
              onClear={resetSearch}
              placeholder={t("pos.suppliers.searchPlaceholder")}
              hideButton
              className="w-full sm:w-auto sm:max-w-xs"
            />
          </div>
        </div>

        {filtersOpen && (
          <div className="mt-3 border-t border-border/60 pt-3">
            <PosFilterSelect
              value={contactFilter}
              options={CONTACT_FILTERS}
              onChange={setContactFilter}
              ariaLabel={t("pos.suppliers.filterByContact")}
              getLabel={(value) => t(`pos.filters.contact.${value}`)}
            />
          </div>
        )}
      </div>

      {query.isLoading && !query.data && (
        viewMode === "grid" ? <CardGridSkeleton count={8} /> : <TableSkeleton />
      )}
      {query.isError && <ErrorState />}
      {!query.isLoading && rows.length === 0 && (
        <EmptyState message={t("pos.suppliers.empty")} />
      )}

      {!query.isLoading && rows.length > 0 && viewMode === "grid" && (
        <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {rows.map((row) => (
            <SupplierCard
              key={row.id}
              supplier={row}
              onEdit={() => openEdit(row)}
              onDelete={() => requestDelete(row)}
            />
          ))}
        </div>
      )}

      {!query.isLoading && rows.length > 0 && viewMode === "list" && (
        <>
          <PosRecordCardList>
            {rows.map((row) => (
              <PosRecordCard
                key={row.id}
                title={row.name}
                fields={[
                  { label: t("pos.suppliers.phone"), value: row.phone ?? null },
                  { label: t("pos.suppliers.address"), value: row.address ?? null },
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
                      onClick={() => requestDelete(row)}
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
                  <PosTableHeaderCell>{t("pos.suppliers.name")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.suppliers.phone")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.suppliers.address")}</PosTableHeaderCell>
                  <PosTableHeaderCell />
                </tr>
              </PosTableHead>
              <PosTableBody>
                {rows.map((row) => (
                  <PosTableRow key={row.id}>
                    <PosTableCell className="font-medium">{row.name}</PosTableCell>
                    <PosTableCell>{row.phone ?? "-"}</PosTableCell>
                    <PosTableCell>{row.address ?? "-"}</PosTableCell>
                    <PosTableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
                          {t("pos.common.edit")}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => requestDelete(row)}
                        >
                          {t("pos.common.delete")}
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
        pageSizeOptions={PAGE_SIZE_OPTIONS.members}
        onPageChange={setPage}
        onPageSizeChange={setLimit}
      />

      {formOpen && (
        <SupplierFormModal
          supplier={editingSupplier}
          isPending={create.isPending || update.isPending}
          error={create.error || update.error}
          onClose={() => setFormOpen(false)}
          onSubmit={(values) => {
            if (editingSupplier) {
              update.mutate(
                { id: editingSupplier.id, input: values },
                { onSuccess: () => setFormOpen(false) },
              );
            } else {
              create.mutate(values, { onSuccess: () => setFormOpen(false) });
            }
          }}
        />
      )}

      {deletingSupplier && (
        <DeleteConfirmModal
          title={t("pos.suppliers.deleteTitle")}
          message={t("pos.suppliers.deleteConfirm", { name: deletingSupplier.name })}
          confirmLabel={t("pos.common.delete")}
          cancelLabel={t("pos.common.cancel")}
          closeLabel={t("pos.common.close")}
          isPending={remove.isPending}
          onClose={() => setDeletingSupplier(null)}
          onConfirm={confirmDelete}
        />
      )}
    </PosPageShell>
  );
}

function SupplierViewToggle({
  viewMode,
  onChange,
}: {
  viewMode: ViewMode;
  onChange: (mode: ViewMode) => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-2.5">
      <span className="whitespace-nowrap text-sm text-muted-foreground">
        {viewMode === "grid"
          ? t("pos.suppliers.showListView")
          : t("pos.suppliers.showGridView")}
      </span>
      <div
        className="inline-flex shrink-0 rounded-lg border border-border/70 bg-muted/25 p-0.5"
        role="group"
        aria-label={t("pos.suppliers.viewLayout")}
      >
        <button
          type="button"
          aria-pressed={viewMode === "grid"}
          onClick={() => onChange("grid")}
          className={cn(
            "inline-flex size-8 items-center justify-center rounded-md transition-colors",
            viewMode === "grid"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <LayoutGrid className="size-3.5" />
        </button>
        <button
          type="button"
          aria-pressed={viewMode === "list"}
          onClick={() => onChange("list")}
          className={cn(
            "inline-flex size-8 items-center justify-center rounded-md transition-colors",
            viewMode === "list"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <List className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function getSupplierCardLabel(supplier: Supplier): string {
  const secondary = supplier.address?.trim() || supplier.phone?.trim();
  if (secondary) {
    return `${supplier.name} (${secondary})`;
  }
  return supplier.name;
}

function SupplierCard({
  supplier,
  onEdit,
  onDelete,
}: {
  supplier: Supplier;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { t } = useTranslation();
  const label = getSupplierCardLabel(supplier);

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm transition-all hover:border-border hover:shadow-md">
      <div className="flex min-h-[148px] flex-col items-center justify-center bg-muted/15 px-3 pb-4 pt-5">
        <div className="flex size-[4.5rem] items-center justify-center rounded-full bg-gradient-to-b from-primary/10 to-primary/5 ring-1 ring-primary/10">
          <Truck className="size-9 text-primary/65" strokeWidth={1.5} aria-hidden />
        </div>
        <p
          className="mt-3.5 w-full truncate px-1 text-center text-[13px] font-medium leading-snug text-foreground/90"
          title={label}
        >
          {label}
        </p>
      </div>

      <div className="grid grid-cols-2 divide-x divide-border/60 border-t border-border/60 bg-card">
        <button
          type="button"
          onClick={onEdit}
          className="flex items-center justify-center py-3 text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
          aria-label={t("pos.common.edit")}
        >
          <Pencil className="size-4" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="flex items-center justify-center py-3 text-muted-foreground transition-colors hover:bg-destructive/8 hover:text-destructive"
          aria-label={t("pos.common.delete")}
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </div>
  );
}

function SupplierFormModal({
  supplier,
  isPending,
  error,
  onClose,
  onSubmit,
}: {
  supplier: Supplier | null;
  isPending: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (values: SupplierFormValues) => void;
}) {
  const { t } = useTranslation();
  const schema = useMemo(() => getSupplierSchema(t), [t]);
  const form = useForm<SupplierFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: supplier?.name ?? "",
      phone: supplier?.phone ?? "",
      address: supplier?.address ?? "",
      note: supplier?.note ?? "",
    },
  });

  return (
    <PosModal
      title={supplier ? t("pos.suppliers.edit") : t("pos.suppliers.add")}
      onClose={onClose}
      closeLabel={t("pos.common.close")}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <FormTextField
            control={form.control}
            name="name"
            label={t("pos.suppliers.name")}
          />
          <FormTextField
            control={form.control}
            name="phone"
            label={t("pos.suppliers.phone")}
          />
          <FormTextField
            control={form.control}
            name="address"
            label={t("pos.suppliers.address")}
          />
          <FormTextareaField
            control={form.control}
            name="note"
            label={t("pos.suppliers.note")}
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
