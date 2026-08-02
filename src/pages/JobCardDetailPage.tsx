import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { ApiErrorAlert } from "@/components/forms/ApiErrorAlert";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextField } from "@/components/forms/FormTextField";
import { FormTextareaField } from "@/components/forms/FormTextareaField";
import {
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
import { ProductCombobox } from "@/components/shared/pos/ProductCombobox";
import { TableSkeleton } from "@/components/shared/pos/TableSkeleton";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Select } from "@/components/ui/select";
import { useJobCard, useJobCardMutations } from "@/hooks/useJobCards";
import { useServiceCatalog } from "@/hooks/useServiceCatalog";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { JobCardStatus, PaymentType } from "@/types/api";
import {
  getJobCardInvoiceSchema,
  getJobCardLaborItemSchema,
  getJobCardPartItemSchema,
  type JobCardInvoiceFormValues,
  type JobCardLaborItemFormValues,
  type JobCardPartItemFormValues,
} from "@/validation/jobCard.validation";

const EDITABLE_STATUSES: Array<Exclude<JobCardStatus, "INVOICED">> = [
  "OPEN",
  "IN_PROGRESS",
  "WAITING_PARTS",
  "COMPLETED",
  "CANCELLED",
];

const PAYMENT_OPTIONS: Array<{ value: PaymentType; label: string }> = [
  { value: "CASH", label: "CASH" },
  { value: "KBZPAY", label: "KBZPAY" },
  { value: "WAVEPAY", label: "WAVEPAY" },
  { value: "CARD", label: "CARD" },
  { value: "BANKING", label: "BANKING" },
];

export function JobCardDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const query = useJobCard(id ?? null);
  const mutations = useJobCardMutations();
  const job = query.data;

  const [partOpen, setPartOpen] = useState(false);
  const [laborOpen, setLaborOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  const canEdit = job && job.status !== "INVOICED" && job.status !== "CANCELLED";
  const canInvoice =
    job &&
    (job.status === "COMPLETED" ||
      job.status === "IN_PROGRESS" ||
      job.status === "WAITING_PARTS" ||
      job.status === "OPEN") &&
    job.items.length > 0;

  if (query.isLoading && !job) {
    return (
      <PosPageShell>
        <TableSkeleton rows={6} cols={4} />
      </PosPageShell>
    );
  }

  if (query.isError || !job) {
    return (
      <PosPageShell>
        <ErrorState />
      </PosPageShell>
    );
  }

  return (
    <PosPageShell>
      <PageHeader
        title={job.jobNumber}
        description={`${job.customer.name} · ${job.vehicle.plateNumber} · ${job.vehicle.make} ${job.vehicle.model}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => navigate("/job-cards")}>
              <ArrowLeft className="size-4" />
              {t("pos.common.prev")}
            </Button>
            {canInvoice && (
              <Button onClick={() => setInvoiceOpen(true)}>
                {t("pos.jobCards.invoice")}
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-border/70 bg-card p-4 shadow-sm lg:col-span-2">
          <dl className="grid gap-3 sm:grid-cols-2 text-sm">
            <DetailRow
              label={t("pos.jobCards.statusLabel")}
              value={t(`pos.jobCards.status.${job.status}`)}
            />
            <DetailRow
              label={t("pos.jobCards.openedAt")}
              value={formatDateTime(job.openedAt)}
            />
            <DetailRow
              label={t("pos.jobCards.complaint")}
              value={job.complaint}
            />
            <DetailRow
              label={t("pos.jobCards.diagnosis")}
              value={job.diagnosis}
            />
            <DetailRow
              label={t("pos.jobCards.odometerIn")}
              value={job.odometerIn}
            />
            <DetailRow
              label={t("pos.jobCards.notes")}
              value={job.notes}
            />
            {job.order && (
              <DetailRow
                label={t("pos.orders.invoice")}
                value={job.order.invoiceNumber}
              />
            )}
          </dl>

          {canEdit && (
            <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-border/60 pt-4">
              <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
                {t("pos.jobCards.updateStatus")}
                <Select
                  value={job.status === "INVOICED" ? "COMPLETED" : job.status}
                  onChange={(event) => {
                    const status = event.target.value as Exclude<
                      JobCardStatus,
                      "INVOICED"
                    >;
                    mutations.update.mutate({
                      id: job.id,
                      input: { status },
                    });
                  }}
                >
                  {EDITABLE_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {t(`pos.jobCards.status.${status}`)}
                    </option>
                  ))}
                </Select>
              </label>
              <ApiErrorAlert error={mutations.update.error} />
            </div>
          )}
        </section>

        <section className="rounded-xl border border-border/70 bg-card p-4 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-foreground">
            {t("pos.jobCards.totals")}
          </h3>
          <dl className="space-y-2 text-sm">
            <DetailRow
              label={t("pos.reports.gross")}
              value={formatMoney(job.subtotal)}
            />
            <DetailRow
              label={t("pos.reports.itemDiscount")}
              value={formatMoney(job.itemDiscount)}
            />
            <DetailRow
              label={t("pos.reports.orderDiscount")}
              value={formatMoney(job.orderDiscount)}
            />
            <DetailRow
              label={t("pos.reports.tax")}
              value={formatMoney(job.taxAmount)}
            />
            <DetailRow
              label={t("pos.jobCards.total")}
              value={formatMoney(job.netTotal)}
              strong
            />
          </dl>
        </section>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-foreground">
          {t("pos.jobCards.items")}
        </h2>
        {canEdit && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setPartOpen(true)}>
              <Plus className="size-4" />
              {t("pos.jobCards.addPart")}
            </Button>
            <Button size="sm" onClick={() => setLaborOpen(true)}>
              <Plus className="size-4" />
              {t("pos.jobCards.addLabor")}
            </Button>
          </div>
        )}
      </div>

      {job.items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {t("pos.jobCards.noItems")}
        </p>
      ) : (
        <div className="mt-3">
          <PosDataTable>
            <PosTable>
              <PosTableHead>
                <tr>
                  <PosTableHeaderCell>{t("pos.jobCards.itemType")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.jobCards.itemName")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.stock.qty")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.stock.price")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.settings.discount")}</PosTableHeaderCell>
                  <PosTableHeaderCell>{t("pos.jobCards.lineTotal")}</PosTableHeaderCell>
                  {canEdit && <PosTableHeaderCell />}
                </tr>
              </PosTableHead>
              <PosTableBody>
                {job.items.map((item) => (
                  <PosTableRow key={item.id}>
                    <PosTableCell>
                      {t(`pos.jobCards.itemTypes.${item.itemType}`)}
                    </PosTableCell>
                    <PosTableCell className="font-medium">
                      {item.name}
                      <span className="block text-xs text-muted-foreground">
                        {item.code}
                      </span>
                    </PosTableCell>
                    <PosTableCell>{item.quantity}</PosTableCell>
                    <PosTableCell>{formatMoney(item.unitPrice)}</PosTableCell>
                    <PosTableCell>{formatMoney(item.discount)}</PosTableCell>
                    <PosTableCell>{formatMoney(item.lineTotal)}</PosTableCell>
                    {canEdit && (
                      <PosTableCell>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() =>
                            mutations.removeItem.mutate({
                              jobCardId: job.id,
                              itemId: item.id,
                            })
                          }
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </PosTableCell>
                    )}
                  </PosTableRow>
                ))}
              </PosTableBody>
            </PosTable>
          </PosDataTable>
        </div>
      )}

      {partOpen && (
        <AddPartModal
          isPending={mutations.addItem.isPending}
          error={mutations.addItem.error}
          onClose={() => setPartOpen(false)}
          onSubmit={(values) => {
            mutations.addItem.mutate(
              {
                jobCardId: job.id,
                input: {
                  itemType: "PART",
                  productId: values.productId,
                  quantity: values.quantity,
                  unitPrice: values.unitPrice,
                  discount: values.discount ?? 0,
                },
              },
              { onSuccess: () => setPartOpen(false) },
            );
          }}
        />
      )}

      {laborOpen && (
        <AddLaborModal
          isPending={mutations.addItem.isPending}
          error={mutations.addItem.error}
          onClose={() => setLaborOpen(false)}
          onSubmit={(values) => {
            mutations.addItem.mutate(
              {
                jobCardId: job.id,
                input: {
                  itemType: "LABOR",
                  serviceCatalogId: values.serviceCatalogId,
                  quantity: values.quantity,
                  unitPrice: values.unitPrice,
                  discount: values.discount ?? 0,
                },
              },
              { onSuccess: () => setLaborOpen(false) },
            );
          }}
        />
      )}

      {invoiceOpen && (
        <InvoiceModal
          netTotal={job.netTotal}
          isPending={mutations.invoice.isPending}
          error={mutations.invoice.error}
          onClose={() => setInvoiceOpen(false)}
          onSubmit={(values) => {
            mutations.invoice.mutate(
              {
                jobCardId: job.id,
                input: {
                  paymentType: values.paymentType,
                  paidAmount: values.paidAmount,
                  orderDiscount: values.orderDiscount ?? 0,
                  taxAmount: values.taxAmount ?? 0,
                  notes: values.notes?.trim() || null,
                },
              },
              {
                onSuccess: (result) => {
                  setInvoiceOpen(false);
                  navigate(
                    `/orders/completed?q=${result.order.invoiceNumber ?? ""}`,
                  );
                },
              },
            );
          }}
        />
      )}
    </PosPageShell>
  );
}

function DetailRow({
  label,
  value,
  strong,
}: {
  label: string;
  value: string | number | null | undefined;
  strong?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={
          strong
            ? "text-right font-bold text-foreground"
            : "text-right text-foreground"
        }
      >
        {value == null || value === "" ? "-" : value}
      </dd>
    </div>
  );
}

function AddPartModal({
  isPending,
  error,
  onClose,
  onSubmit,
}: {
  isPending: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (values: JobCardPartItemFormValues) => void;
}) {
  const { t } = useTranslation();
  const schema = useMemo(() => getJobCardPartItemSchema(t), [t]);
  const [productLabel, setProductLabel] = useState("");
  const form = useForm<JobCardPartItemFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      productId: "",
      quantity: 1,
      unitPrice: undefined,
      discount: 0,
    },
  });

  return (
    <PosModal
      title={t("pos.jobCards.addPart")}
      onClose={onClose}
      closeLabel={t("pos.common.close")}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <FormField
            control={form.control}
            name="productId"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold text-muted-foreground">
                  {t("pos.stock.product")}
                </FormLabel>
                <FormControl>
                  <ProductCombobox
                    value={field.value}
                    selectedLabel={productLabel}
                    onChange={(productId, product) => {
                      field.onChange(productId);
                      setProductLabel(`${product.name} (${product.code})`);
                      form.setValue("unitPrice", product.finalPrice);
                    }}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <FormTextField
              control={form.control}
              name="quantity"
              label={t("pos.stock.qty")}
              type="number"
              min={1}
            />
            <FormTextField
              control={form.control}
              name="unitPrice"
              label={t("pos.stock.price")}
              type="number"
              min={0}
            />
            <FormTextField
              control={form.control}
              name="discount"
              label={t("pos.settings.discount")}
              type="number"
              min={0}
            />
          </div>
          <ApiErrorAlert error={error} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              {t("pos.common.cancel")}
            </Button>
            <Button type="submit" disabled={isPending}>
              {t("pos.common.add")}
            </Button>
          </div>
        </form>
      </Form>
    </PosModal>
  );
}

function AddLaborModal({
  isPending,
  error,
  onClose,
  onSubmit,
}: {
  isPending: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (values: JobCardLaborItemFormValues) => void;
}) {
  const { t } = useTranslation();
  const schema = useMemo(() => getJobCardLaborItemSchema(t), [t]);
  const catalogQuery = useServiceCatalog({ page: 1, limit: 100, isActive: true });
  const catalog = catalogQuery.data?.items ?? [];
  const form = useForm<JobCardLaborItemFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      serviceCatalogId: "",
      quantity: 1,
      unitPrice: undefined,
      discount: 0,
    },
  });

  return (
    <PosModal
      title={t("pos.jobCards.addLabor")}
      onClose={onClose}
      closeLabel={t("pos.common.close")}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <FormField
            control={form.control}
            name="serviceCatalogId"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold text-muted-foreground">
                  {t("pos.modules.serviceCatalog")}
                </FormLabel>
                <FormControl>
                  <Select
                    value={field.value}
                    onChange={(event) => {
                      const id = event.target.value;
                      field.onChange(id);
                      const selected = catalog.find((item) => item.id === id);
                      if (selected) {
                        form.setValue("unitPrice", selected.sellingPrice);
                      }
                    }}
                  >
                    <option value="">{t("pos.jobCards.selectLabor")}</option>
                    {catalog.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({formatMoney(item.sellingPrice)})
                      </option>
                    ))}
                  </Select>
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <FormTextField
              control={form.control}
              name="quantity"
              label={t("pos.stock.qty")}
              type="number"
              min={1}
            />
            <FormTextField
              control={form.control}
              name="unitPrice"
              label={t("pos.stock.price")}
              type="number"
              min={0}
            />
            <FormTextField
              control={form.control}
              name="discount"
              label={t("pos.settings.discount")}
              type="number"
              min={0}
            />
          </div>
          <ApiErrorAlert error={error} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              {t("pos.common.cancel")}
            </Button>
            <Button type="submit" disabled={isPending}>
              {t("pos.common.add")}
            </Button>
          </div>
        </form>
      </Form>
    </PosModal>
  );
}

function InvoiceModal({
  netTotal,
  isPending,
  error,
  onClose,
  onSubmit,
}: {
  netTotal: number;
  isPending: boolean;
  error: unknown;
  onClose: () => void;
  onSubmit: (values: JobCardInvoiceFormValues) => void;
}) {
  const { t } = useTranslation();
  const schema = useMemo(() => getJobCardInvoiceSchema(t), [t]);
  const form = useForm<JobCardInvoiceFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      paymentType: "CASH",
      paidAmount: netTotal,
      orderDiscount: 0,
      taxAmount: 0,
      notes: "",
    },
  });

  return (
    <PosModal
      title={t("pos.jobCards.invoiceTitle")}
      description={t("pos.jobCards.invoiceDescription")}
      onClose={onClose}
      closeLabel={t("pos.common.close")}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <FormSelect
            control={form.control}
            name="paymentType"
            label={t("pos.orders.payment")}
            options={PAYMENT_OPTIONS.map((option) => ({
              value: option.value,
              label: t(`pos.filters.payment.${option.value}`),
            }))}
          />
          <FormTextField
            control={form.control}
            name="paidAmount"
            label={t("pos.sale.paidAmount")}
            type="number"
            min={0}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <FormTextField
              control={form.control}
              name="orderDiscount"
              label={t("pos.reports.orderDiscount")}
              type="number"
              min={0}
            />
            <FormTextField
              control={form.control}
              name="taxAmount"
              label={t("pos.reports.tax")}
              type="number"
              min={0}
            />
          </div>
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
              {t("pos.jobCards.invoice")}
            </Button>
          </div>
        </form>
      </Form>
    </PosModal>
  );
}
