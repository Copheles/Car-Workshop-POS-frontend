import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ApiErrorAlert } from "@/components/forms/ApiErrorAlert";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextareaField } from "@/components/forms/FormTextareaField";
import { JobCardStatusBadge } from "@/components/shared/pos/JobCardStatusBadge";
import { formatDateTime } from "@/lib/format";
import type { JobCard, UpdateJobCardInput } from "@/types/api";
import {
  getJobCardUpdateSchema,
  JOB_CARD_UPDATE_STATUSES,
  type JobCardUpdateFormValues,
} from "@/validation/jobCard.validation";

function jobToFormValues(job: JobCard): JobCardUpdateFormValues {
  const status = JOB_CARD_UPDATE_STATUSES.includes(
    job.status as JobCardUpdateFormValues["status"],
  )
    ? (job.status as JobCardUpdateFormValues["status"])
    : "OPEN";

  return {
    status,
    complaint: job.complaint,
    diagnosis: job.diagnosis ?? "",
    notes: job.notes ?? "",
    odometerIn: job.odometerIn,
  };
}

function formValuesToUpdateInput(
  values: JobCardUpdateFormValues,
): UpdateJobCardInput {
  return {
    status: values.status,
    complaint: values.complaint.trim(),
    diagnosis: values.diagnosis?.trim() || null,
    notes: values.notes?.trim() || null,
    odometerIn: values.odometerIn,
  };
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right text-foreground">
        {value == null || value === "" ? "-" : value}
      </dd>
    </div>
  );
}

export function JobCardInfoSection({
  job,
  canEdit,
  isPending,
  error,
  onSave,
}: {
  job: JobCard;
  canEdit: boolean;
  isPending: boolean;
  error: unknown;
  onSave: (input: UpdateJobCardInput) => void;
}) {
  const { t } = useTranslation();
  const schema = useMemo(() => getJobCardUpdateSchema(t), [t]);
  const form = useForm<JobCardUpdateFormValues>({
    resolver: zodResolver(schema),
    defaultValues: jobToFormValues(job),
  });

  useEffect(() => {
    form.reset(jobToFormValues(job));
  }, [form, job]);

  const statusOptions = useMemo(
    () =>
      JOB_CARD_UPDATE_STATUSES.map((status) => ({
        value: status,
        label: t(`pos.jobCards.status.${status}`),
      })),
    [t],
  );

  if (!canEdit) {
    return (
      <section className="rounded-xl border border-border/70 bg-card p-4 shadow-sm lg:col-span-2">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="flex items-start justify-between gap-3 sm:col-span-2">
            <dt className="text-muted-foreground">{t("pos.jobCards.statusLabel")}</dt>
            <dd>
              <JobCardStatusBadge status={job.status} />
            </dd>
          </div>
          <DetailRow
            label={t("pos.jobCards.openedAt")}
            value={formatDateTime(job.openedAt)}
          />
          <DetailRow label={t("pos.jobCards.complaint")} value={job.complaint} />
          <DetailRow
            label={t("pos.jobCards.diagnosis")}
            value={job.diagnosis}
          />
          <DetailRow
            label={t("pos.jobCards.odometerIn")}
            value={job.odometerIn}
          />
          <DetailRow label={t("pos.jobCards.notes")} value={job.notes} />
          {job.order && (
            <DetailRow
              label={t("pos.orders.invoice")}
              value={job.order.invoiceNumber}
            />
          )}
        </dl>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-border/70 bg-card p-4 shadow-sm lg:col-span-2">
      <Form {...form}>
        <form
          className="space-y-4"
          onSubmit={form.handleSubmit((values) =>
            onSave(formValuesToUpdateInput(values)),
          )}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect
              control={form.control}
              name="status"
              label={t("pos.jobCards.statusLabel")}
              options={statusOptions}
              size="sm"
            />
            <div className="grid gap-1">
              <span className="text-xs font-semibold text-muted-foreground">
                {t("pos.jobCards.openedAt")}
              </span>
              <p className="text-sm text-foreground">
                {formatDateTime(job.openedAt)}
              </p>
            </div>
            <FormTextareaField
              control={form.control}
              name="complaint"
              label={t("pos.jobCards.complaint")}
              rows={3}
              className="sm:col-span-2"
            />
            <FormTextareaField
              control={form.control}
              name="diagnosis"
              label={t("pos.jobCards.diagnosis")}
              rows={2}
            />
            <FormField
              control={form.control}
              name="odometerIn"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-muted-foreground">
                    {t("pos.jobCards.odometerIn")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={0}
                      className="h-9 text-xs"
                      value={field.value ?? ""}
                      onChange={(event) => {
                        const next = event.target.value;
                        field.onChange(next === "" ? null : Number(next));
                      }}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
            <FormTextareaField
              control={form.control}
              name="notes"
              label={t("pos.jobCards.notes")}
              rows={2}
              className="sm:col-span-2"
            />
          </div>
          {job.order && (
            <DetailRow
              label={t("pos.orders.invoice")}
              value={job.order.invoiceNumber}
            />
          )}
          <ApiErrorAlert error={error} />
          <div className="flex flex-wrap justify-end gap-2 border-t border-border/60 pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() => form.reset(jobToFormValues(job))}
            >
              {t("pos.common.reset")}
            </Button>
            <Button type="submit" size="sm" disabled={isPending}>
              {t("pos.common.save")}
            </Button>
          </div>
        </form>
      </Form>
    </section>
  );
}
