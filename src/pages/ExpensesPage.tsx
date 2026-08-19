import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { ApiErrorAlert } from "@/components/forms/ApiErrorAlert";
import { FormSelect } from "@/components/forms/FormSelect";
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
import { DeleteConfirmModal } from "@/components/shared/pos/DeleteConfirmModal";
import { PosFilterSelect } from "@/components/shared/pos/PosFilterSelect";
import { PosModal } from "@/components/shared/pos/PosModal";
import { PosPageShell } from "@/components/shared/pos/PosPageShell";
import { PosPagination } from "@/components/shared/pos/PosPagination";
import {
  PosRecordCard,
  PosRecordCardList,
} from "@/components/shared/pos/PosRecordCard";
import { PosSearchBar } from "@/components/shared/pos/PosSearchBar";
import { PosToaster, usePosToast } from "@/components/shared/pos/PosToast";
import { PosToolbar } from "@/components/shared/pos/PosToolbar";
import { TableSkeleton } from "@/components/shared/pos/TableSkeleton";
import { useAdminMutations, useExpenses } from "@/hooks/useAdmin";
import { useAppliedSearch } from "@/hooks/useAppliedSearch";
import { DateRangeErrorHint } from "@/components/shared/pos/DateRangeErrorHint";
import { useUrlDateRangeParams } from "@/hooks/useUrlDateRangeParams";
import {
  useUrlEnumParam,
  useUrlLimit,
  useUrlPage,
} from "@/hooks/useUrlQuery";
import { formatDateTime, formatMoney, todayISO } from "@/lib/format";
import {
  PAYMENT_FILTERS,
  paymentFilterToApi,
  type PaymentFilter,
} from "@/lib/listFilters";
import { getTotalCount, getTotalPages } from "@/lib/pagination";
import { PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/queryConfig";
import type { Expense, PaymentType } from "@/types/api";
import {
  getExpenseSchema,
  type ExpenseFormValues,
} from "@/validation/settings.validation";

const PAYMENT_OPTIONS: Array<{ value: PaymentType; label: string }> = [
  { value: "CASH", label: "CASH" },
  { value: "KBZPAY", label: "KBZPAY" },
  { value: "WAVEPAY", label: "WAVEPAY" },
  { value: "CARD", label: "CARD" },
  { value: "BANKING", label: "BANKING" },
];

function toExpenseDefaults(expense?: Expense | null): ExpenseFormValues {
  return {
    name: expense?.name ?? "",
    amount: expense?.amount ?? 0,
    paymentType: expense?.paymentType ?? "CASH",
    expenseDate: expense?.expenseDate
      ? expense.expenseDate.slice(0, 10)
      : todayISO(),
    category: expense?.category ?? "",
    note: expense?.note ?? "",
  };
}

export function ExpensesPage() {
  const { t } = useTranslation();
  const mutations = useAdminMutations();
  const { toasts, showToast, dismiss } = usePosToast();
  const {
    searchInput,
    setSearchInput,
    appliedSearch,
    submitSearch,
    resetSearch,
  } = useAppliedSearch();
  const [page, setPage] = useUrlPage();
  const [limit, setLimit] = useUrlLimit(
    PAGE_SIZE.expenses,
    PAGE_SIZE_OPTIONS.expenses,
  );
  const [paymentFilter, setPaymentFilter] = useUrlEnumParam<PaymentFilter>(
    "payment",
    "ALL",
    PAYMENT_FILTERS,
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
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);

  const expenseQueryParams = useMemo(
    () => ({
      search: appliedSearch || undefined,
      paymentType: paymentFilterToApi(paymentFilter),
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      page,
      limit,
    }),
    [appliedSearch, paymentFilter, fromDate, toDate, page, limit],
  );

  const expensesQuery = useExpenses(expenseQueryParams, {
    enabled: dateRangeValid,
  });
  const expenses = expensesQuery.data?.items ?? [];
  const totalPages = getTotalPages(expensesQuery.data);

  useEffect(() => {
    if (!expensesQuery.data) return;
    const lastPage = getTotalPages(expensesQuery.data);
    if (page > lastPage) {
      setPage(lastPage, { replace: true });
    }
  }, [expensesQuery.data, page, setPage]);

  function openCreate() {
    setEditingExpense(null);
    setFormOpen(true);
  }

  function openEdit(expense: Expense) {
    setEditingExpense(expense);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingExpense(null);
  }

  function resetFilters() {
    resetSearch();
    setPaymentFilter("ALL");
    clearFromDate();
    clearToDate();
  }

  function renderRowActions(row: Expense) {
    return (
      <>
        <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
          <Pencil className="size-3.5" />
          {t("pos.common.edit")}
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => setDeleteTarget(row)}
        >
          <Trash2 className="size-3.5" />
          {t("pos.common.delete")}
        </Button>
      </>
    );
  }

  return (
    <>
      <PosPageShell>
        <PageHeader
          title={t("pos.modules.expenses")}
          description={t("pos.expenses.description")}
          action={
            <Button onClick={openCreate}>
              <Plus className="size-4" />
              {t("pos.settings.addExpense")}
            </Button>
          }
        />

        <div className="space-y-4">
          <PosToolbar>
            <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-4">
              <PosSearchBar
                value={searchInput}
                onChange={setSearchInput}
                onSubmit={submitSearch}
                onClear={resetSearch}
                placeholder={t("pos.expenses.searchPlaceholder")}
                className="w-full lg:max-w-xl lg:flex-1"
              />
              <div className="grid gap-2 sm:grid-cols-4 lg:w-auto">
                <input
                  type="date"
                  value={fromDate}
                  onChange={(event) => setFromDate(event.target.value)}
                  className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                  aria-label={t("pos.reports.from")}
                />
                <input
                  type="date"
                  value={toDate}
                  onChange={(event) => setToDate(event.target.value)}
                  className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                  aria-label={t("pos.reports.to")}
                />
                <PosFilterSelect
                  value={paymentFilter}
                  options={PAYMENT_FILTERS}
                  onChange={setPaymentFilter}
                  ariaLabel={t("pos.orders.payment")}
                  getLabel={(value) => t(`pos.filters.payment.${value}`)}
                />
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  {t("pos.common.reset")}
                </Button>
              </div>
              <DateRangeErrorHint message={dateRangeError} />
            </div>
          </PosToolbar>

          {expensesQuery.isLoading && !expensesQuery.data && <TableSkeleton />}
          {expensesQuery.isError && <ErrorState />}
          {!expensesQuery.isLoading && expenses.length === 0 && (
            <EmptyState message={t("pos.expenses.empty")} />
          )}

          {!expensesQuery.isLoading && expenses.length > 0 && (
            <>
              <PosRecordCardList>
                {expenses.map((expense) => (
                  <PosRecordCard
                    key={expense.id}
                    title={expense.name}
                    subtitle={expense.category || t("pos.expenses.noCategory")}
                    trailing={
                      <span className="text-sm font-semibold text-foreground">
                        {formatMoney(expense.amount)}
                      </span>
                    }
                    fields={[
                      {
                        label: t("pos.orders.payment"),
                        value: expense.paymentType,
                      },
                      {
                        label: t("pos.orders.date"),
                        value: formatDateTime(expense.expenseDate),
                      },
                      {
                        label: t("pos.members.note"),
                        value: expense.note?.trim() ? expense.note : null,
                      },
                    ]}
                    actions={renderRowActions(expense)}
                  />
                ))}
              </PosRecordCardList>

              <PosDataTable className="hidden md:block">
                <PosTable>
                  <PosTableHead>
                    <tr>
                      <PosTableHeaderCell>
                        {t("pos.settings.expenseName")}
                      </PosTableHeaderCell>
                      <PosTableHeaderCell>
                        {t("pos.settings.expenseAmount")}
                      </PosTableHeaderCell>
                      <PosTableHeaderCell>
                        {t("pos.orders.payment")}
                      </PosTableHeaderCell>
                      <PosTableHeaderCell>
                        {t("pos.expenses.category")}
                      </PosTableHeaderCell>
                      <PosTableHeaderCell>
                        {t("pos.settings.expenseDate")}
                      </PosTableHeaderCell>
                      <PosTableHeaderCell>
                        {t("pos.members.note")}
                      </PosTableHeaderCell>
                      <PosTableHeaderCell />
                    </tr>
                  </PosTableHead>
                  <PosTableBody>
                    {expenses.map((expense) => (
                      <PosTableRow key={expense.id}>
                        <PosTableCell className="font-medium">
                          {expense.name}
                        </PosTableCell>
                        <PosTableCell>{formatMoney(expense.amount)}</PosTableCell>
                        <PosTableCell>{expense.paymentType}</PosTableCell>
                        <PosTableCell>
                          {expense.category || t("pos.expenses.noCategory")}
                        </PosTableCell>
                        <PosTableCell>
                          {formatDateTime(expense.expenseDate)}
                        </PosTableCell>
                        <PosTableCell className="max-w-[220px]">
                          {expense.note?.trim() ? (
                            <span className="line-clamp-2 text-sm text-muted-foreground">
                              {expense.note}
                            </span>
                          ) : (
                            <span className="text-muted-foreground/40">-</span>
                          )}
                        </PosTableCell>
                        <PosTableCell>
                          <div className="flex justify-end gap-2">
                            {renderRowActions(expense)}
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
            total={getTotalCount(expensesQuery.data)}
            limit={limit}
            pageSizeOptions={PAGE_SIZE_OPTIONS.expenses}
            onPageChange={setPage}
            onPageSizeChange={setLimit}
          />
        </div>
      </PosPageShell>

      {formOpen && (
        <PosModal
          title={
            editingExpense
              ? t("pos.expenses.editTitle")
              : t("pos.settings.addExpense")
          }
          description={editingExpense?.name}
          onClose={closeForm}
          closeLabel={t("pos.common.close")}
        >
          <ExpenseForm
            expense={editingExpense}
            saving={
              mutations.createExpense.isPending ||
              mutations.updateExpense.isPending
            }
            error={
              editingExpense
                ? mutations.updateExpense.error
                : mutations.createExpense.error
            }
            onCancel={closeForm}
            onSubmit={(values) => {
              if (editingExpense) {
                mutations.updateExpense.mutate(
                  { id: editingExpense.id, input: values },
                  {
                    onSuccess: () => {
                      showToast("success", t("pos.expenses.updated"));
                      closeForm();
                    },
                  },
                );
                return;
              }

              mutations.createExpense.mutate(values, {
                onSuccess: () => {
                  showToast("success", t("pos.expenses.added"));
                  closeForm();
                },
              });
            }}
          />
        </PosModal>
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          title={t("pos.expenses.deleteTitle")}
          message={t("pos.expenses.deleteConfirm", {
            name: deleteTarget.name,
          })}
          confirmLabel={t("pos.common.delete")}
          cancelLabel={t("pos.common.cancel")}
          closeLabel={t("pos.common.close")}
          isPending={mutations.deleteExpense.isPending}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() =>
            mutations.deleteExpense.mutate(deleteTarget.id, {
              onSuccess: () => {
                showToast("success", t("pos.expenses.deleted"));
                setDeleteTarget(null);
              },
            })
          }
        />
      )}

      <PosToaster toasts={toasts} onDismiss={dismiss} />
    </>
  );
}

function ExpenseForm({
  expense,
  saving,
  error,
  onCancel,
  onSubmit,
}: {
  expense?: Expense | null;
  saving: boolean;
  error: unknown;
  onCancel: () => void;
  onSubmit: (values: ExpenseFormValues) => void;
}) {
  const { t } = useTranslation();
  const schema = useMemo(() => getExpenseSchema(t), [t]);
  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toExpenseDefaults(expense),
  });

  useEffect(() => {
    form.reset(toExpenseDefaults(expense));
  }, [expense, form]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-3">
        <FormTextField
          control={form.control}
          name="name"
          label={t("pos.settings.expenseName")}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <FormTextField
            control={form.control}
            name="amount"
            label={t("pos.settings.expenseAmount")}
            type="number"
            min={1}
          />
          <FormTextField
            control={form.control}
            name="expenseDate"
            label={t("pos.settings.expenseDate")}
            type="date"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <FormSelect
            control={form.control}
            name="paymentType"
            label={t("pos.sale.paymentType")}
            options={PAYMENT_OPTIONS}
          />
          <FormTextField
            control={form.control}
            name="category"
            label={t("pos.expenses.category")}
          />
        </div>
        <FormTextareaField
          control={form.control}
          name="note"
          label={t("pos.members.note")}
          rows={3}
        />
        <ApiErrorAlert error={error} />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
            {t("pos.common.cancel")}
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? t("pos.common.loading") : t("pos.common.save")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
