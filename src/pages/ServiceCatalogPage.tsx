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
import { TableSkeleton } from "@/components/shared/pos/TableSkeleton";
import { useAppliedSearch } from "@/hooks/useAppliedSearch";
import { useUrlLimit, useUrlPage } from "@/hooks/useUrlQuery";
import {
  useServiceCatalog,
  useServiceCatalogMutations,
} from "@/hooks/useServiceCatalog";
import { formatMoney } from "@/lib/format";
import { getTotalCount, getTotalPages } from "@/lib/pagination";
import { PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/queryConfig";
import type { ServiceCatalogItem } from "@/types/api";
import {
  getServiceCatalogSchema,
  type ServiceCatalogFormValues,
} from "@/validation/serviceCatalog.validation";

export function ServiceCatalogPage() {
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
    PAGE_SIZE.serviceCatalog,
    PAGE_SIZE_OPTIONS.serviceCatalog,
  );
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ServiceCatalogItem | null>(
    null,
  );
  const [deletingItem, setDeletingItem] = useState<ServiceCatalogItem | null>(
    null,
  );

  const query = useServiceCatalog({
    search: appliedSearch || undefined,
    page,
    limit,
  });
  const { create, update, remove } = useServiceCatalogMutations();

  const rows = query.data?.items ?? [];
  const totalPages = getTotalPages(query.data);

  function openCreate() {
    setEditingItem(null);
    setFormOpen(true);
  }

  function openEdit(item: ServiceCatalogItem) {
    setEditingItem(item);
    setFormOpen(true);
  }

  function confirmDelete() {
    if (!deletingItem) return;
    remove.mutate(deletingItem.id, {
      onSuccess: () => setDeletingItem(null),
    });
  }

  return (
    <PosPageShell>
      <PageHeader
        title={t("pos.modules.serviceCatalog")}
        description={t("pos.serviceCatalog.description")}
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            {t("pos.serviceCatalog.add")}
          </Button>
        }
      />

      <PosToolbar>
        <PosSearchBar
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={submitSearch}
          onClear={resetSearch}
          placeholder={t("pos.serviceCatalog.searchPlaceholder")}
        />
      </PosToolbar>

      {query.isLoading && !query.data && <TableSkeleton />}
      {query.isError && <ErrorState />}
      {!query.isLoading && rows.length === 0 && (
        <EmptyState message={t("pos.serviceCatalog.empty")} />
      )}

      {!query.isLoading && rows.length > 0 && (
        <>
          <PosRecordCardList>
            {rows.map((row) => (
              <PosRecordCard
                key={row.id}
                title={row.name}
                subtitle={row.code}
                fields={[
                  {
                    label: t("pos.serviceCatalog.sellingPrice"),
                    value: formatMoney(row.sellingPrice),
                  },
                  {
                    label: t("pos.serviceCatalog.estimatedMinutes"),
                    value: row.estimatedMinutes ?? null,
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
                      onClick={() => setDeletingItem(row)}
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
                  <PosTableHeaderCell>{t("pos.serviceCatalog.name")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.serviceCatalog.code")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.serviceCatalog.sellingPrice")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.serviceCatalog.estimatedMinutes")}</PosTableHeaderCell>
                  <PosTableHeaderCell />
                </tr>
              </PosTableHead>
              <PosTableBody>
                {rows.map((row) => (
                  <PosTableRow key={row.id}>
                    <PosTableCell className="font-medium">{row.name}</PosTableCell>
                    <PosTableCell>{row.code}</PosTableCell>
                    <PosTableCell>{formatMoney(row.sellingPrice)}</PosTableCell>
                    <PosTableCell>{row.estimatedMinutes ?? "-"}</PosTableCell>
                    <PosTableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setDeletingItem(row)}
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
        pageSizeOptions={PAGE_SIZE_OPTIONS.serviceCatalog}
        onPageChange={setPage}
        onPageSizeChange={setLimit}
      />

      {formOpen && (
        <ServiceCatalogFormModal
          item={editingItem}
          isPending={create.isPending || update.isPending}
          error={create.error || update.error}
          onClose={() => setFormOpen(false)}
          onSubmit={(values) => {
            const input = {
              name: values.name,
              code: values.code,
              sellingPrice: values.sellingPrice,
              description: values.description?.trim() || null,
              estimatedMinutes:
                values.estimatedMinutes && values.estimatedMinutes > 0
                  ? values.estimatedMinutes
                  : null,
            };
            if (editingItem) {
              update.mutate(
                { id: editingItem.id, input },
                { onSuccess: () => setFormOpen(false) },
              );
            } else {
              create.mutate(input, { onSuccess: () => setFormOpen(false) });
            }
          }}
        />
      )}

      {deletingItem && (
        <DeleteConfirmModal
          title={t("pos.serviceCatalog.deleteTitle")}
          message={t("pos.serviceCatalog.deleteConfirm", {
            name: deletingItem.name,
          })}
          confirmLabel={t("pos.common.delete")}
          cancelLabel={t("pos.common.cancel")}
          closeLabel={t("pos.common.close")}
          isPending={remove.isPending}
          onClose={() => setDeletingItem(null)}
          onConfirm={confirmDelete}
        />
      )}
    </PosPageShell>
  );
}

function ServiceCatalogFormModal({
  item,
  isPending,
  error,
  onClose,
  onSubmit,
}: {
  item: ServiceCatalogItem | null;
  isPending: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (values: ServiceCatalogFormValues) => void;
}) {
  const { t } = useTranslation();
  const schema = useMemo(() => getServiceCatalogSchema(t), [t]);
  const form = useForm<ServiceCatalogFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: item?.name ?? "",
      code: item?.code ?? "",
      sellingPrice: item?.sellingPrice ?? 0,
      description: item?.description ?? "",
      estimatedMinutes: item?.estimatedMinutes ?? 0,
    },
  });

  return (
    <PosModal
      title={item ? t("pos.serviceCatalog.edit") : t("pos.serviceCatalog.add")}
      onClose={onClose}
      closeLabel={t("pos.common.close")}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <FormTextField
            control={form.control}
            name="name"
            label={t("pos.serviceCatalog.name")}
          />
          <FormTextField
            control={form.control}
            name="code"
            label={t("pos.serviceCatalog.code")}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <FormTextField
              control={form.control}
              name="sellingPrice"
              label={t("pos.serviceCatalog.sellingPrice")}
              type="number"
              min={0}
            />
            <FormTextField
              control={form.control}
              name="estimatedMinutes"
              label={t("pos.serviceCatalog.estimatedMinutes")}
              type="number"
              min={0}
            />
          </div>
          <FormTextareaField
            control={form.control}
            name="description"
            label={t("pos.serviceCatalog.descriptionField")}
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
