import { useEffect, useMemo, useState } from "react";
import {
  useForm,
  type FieldPath,
  type FieldValues,
  type UseFormReturn,
} from "react-hook-form";

type JobCommonFieldValues = FieldValues & {
  complaint: string;
  diagnosis?: string;
  notes?: string;
  odometerIn?: number | null;
};
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { ApiErrorAlert } from "@/components/forms/ApiErrorAlert";
import { FormTextField } from "@/components/forms/FormTextField";
import { FormTextareaField } from "@/components/forms/FormTextareaField";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PosModal } from "@/components/shared/pos/PosModal";
import { CustomerCombobox } from "@/components/shared/pos/CustomerCombobox";
import {
  VehicleCombobox,
  vehicleLabel,
} from "@/components/shared/pos/VehicleCombobox";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useVehicles } from "@/hooks/useVehicles";
import type { JobCardIntakeInput, Vehicle } from "@/types/api";
import {
  getJobCardIntakeSchema,
  type JobCardIntakeFormValues,
} from "@/validation/jobCardIntake.validation";
import {
  getJobCardSchema,
  type JobCardFormValues,
} from "@/validation/jobCard.validation";
import { cn } from "@/lib/utils";

function normalizePlate(plate: string): string {
  return plate.trim().toUpperCase();
}

function findExactPlateMatch(
  plate: string,
  vehicles: Vehicle[],
): Vehicle | null {
  const normalized = normalizePlate(plate);
  if (!normalized) {
    return null;
  }
  return (
    vehicles.find((v) => normalizePlate(v.plateNumber) === normalized) ?? null
  );
}

export function JobCardIntakeForm({
  isPending,
  error,
  onClose,
  onSubmitIntake,
  onSubmitExisting,
}: {
  isPending: boolean;
  error: unknown;
  onClose: () => void;
  onSubmitIntake: (values: JobCardIntakeInput) => void;
  onSubmitExisting: (values: JobCardFormValues) => void;
}) {
  const { t } = useTranslation();
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [matchedVehicle, setMatchedVehicle] = useState<Vehicle | null>(null);
  const [customerLabel, setCustomerLabel] = useState("");
  const [vehicleSelectedLabel, setVehicleSelectedLabel] = useState("");

  const intakeSchema = useMemo(
    () => getJobCardIntakeSchema(t, matchedVehicle == null),
    [t, matchedVehicle],
  );

  const intakeForm = useForm<JobCardIntakeFormValues>({
    resolver: zodResolver(intakeSchema),
    defaultValues: {
      plateNumber: "",
      customerName: "",
      customerPhone: "",
      make: "",
      model: "",
      year: 0,
      color: "",
      vin: "",
      complaint: "",
      diagnosis: "",
      notes: "",
      odometerIn: 0,
    },
  });

  const existingSchema = useMemo(() => getJobCardSchema(t), [t]);
  const existingForm = useForm<JobCardFormValues>({
    resolver: zodResolver(existingSchema),
    defaultValues: {
      customerId: "",
      vehicleId: "",
      complaint: "",
      diagnosis: "",
      notes: "",
      odometerIn: 0,
    },
  });

  const plateValue = intakeForm.watch("plateNumber");
  const debouncedPlate = useDebouncedValue(plateValue, 300);
  const plateLookup = useVehicles(
    {
      search: debouncedPlate.trim() || undefined,
      page: 1,
      limit: 10,
      isActive: true,
    },
    { enabled: debouncedPlate.trim().length >= 2 && !advancedOpen },
  );

  useEffect(() => {
    if (advancedOpen) {
      setMatchedVehicle(null);
      return;
    }
    const match = findExactPlateMatch(
      debouncedPlate,
      plateLookup.data?.items ?? [],
    );
    setMatchedVehicle(match);
    if (match) {
      intakeForm.setValue("make", match.make);
      intakeForm.setValue("model", match.model);
      intakeForm.setValue("customerName", match.customer.name);
      intakeForm.setValue("customerPhone", match.customer.phone ?? "");
      if (match.year) {
        intakeForm.setValue("year", match.year);
      }
      if (match.odometer != null) {
        intakeForm.setValue("odometerIn", match.odometer);
      }
    }
  }, [debouncedPlate, plateLookup.data, advancedOpen, intakeForm]);

  const customerId = existingForm.watch("customerId");
  const isExistingVehicle = matchedVehicle != null && !advancedOpen;

  const handleIntakeSubmit = (values: JobCardIntakeFormValues) => {
    onSubmitIntake({
      plateNumber: values.plateNumber.trim(),
      customerName: values.customerName.trim(),
      customerPhone: values.customerPhone?.trim() || null,
      make: values.make.trim() || null,
      model: values.model.trim() || null,
      year: values.year && values.year > 0 ? values.year : null,
      color: values.color?.trim() || null,
      vin: values.vin?.trim() || null,
      complaint: values.complaint.trim(),
      diagnosis: values.diagnosis?.trim() || null,
      notes: values.notes?.trim() || null,
      odometerIn:
        values.odometerIn != null && values.odometerIn > 0
          ? values.odometerIn
          : null,
    });
  };

  return (
    <PosModal
      title={t("pos.jobCards.add")}
      onClose={onClose}
      closeLabel={t("pos.common.close")}
    >
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setAdvancedOpen((open) => !open)}
          className="flex w-full items-center justify-between rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-left text-sm font-medium text-foreground"
        >
          {t("pos.jobCards.intake.advancedToggle")}
          <ChevronDown
            className={cn(
              "size-4 shrink-0 transition-transform",
              advancedOpen && "rotate-180",
            )}
          />
        </button>

        {advancedOpen ? (
          <Form {...existingForm}>
            <form
              onSubmit={existingForm.handleSubmit(onSubmitExisting)}
              className="space-y-3"
            >
              <FormField
                control={existingForm.control}
                name="customerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-muted-foreground">
                      {t("pos.jobCards.customer")}
                    </FormLabel>
                    <FormControl>
                      <CustomerCombobox
                        allowWalkIn={false}
                        value={field.value}
                        selectedLabel={customerLabel}
                        onChange={(id, customer) => {
                          field.onChange(id);
                          setCustomerLabel(
                            customer
                              ? `${customer.name}${customer.phone ? ` (${customer.phone})` : ""}`
                              : "",
                          );
                          existingForm.setValue("vehicleId", "");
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
                control={existingForm.control}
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
              <JobCommonFields form={existingForm} />
              <ApiErrorAlert error={error} />
              <FormActions isPending={isPending} onClose={onClose} />
            </form>
          </Form>
        ) : (
          <Form {...intakeForm}>
            <form
              onSubmit={intakeForm.handleSubmit(handleIntakeSubmit)}
              className="space-y-3"
            >
              <FormTextField
                control={intakeForm.control}
                name="plateNumber"
                label={t("pos.jobCards.intake.plateNumber")}
                placeholder={t("pos.jobCards.intake.plateHint")}
              />

              {isExistingVehicle && matchedVehicle && (
                <p className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs text-foreground">
                  {t("pos.jobCards.intake.existingVehicle", {
                    plate: matchedVehicle.plateNumber,
                    make: matchedVehicle.make,
                    model: matchedVehicle.model,
                    customer: matchedVehicle.customer.name,
                  })}
                </p>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <FormTextField
                  control={intakeForm.control}
                  name="customerName"
                  label={t("pos.jobCards.customer")}
                  disabled={isExistingVehicle}
                />
                <FormTextField
                  control={intakeForm.control}
                  name="customerPhone"
                  label={t("pos.members.phone")}
                  disabled={isExistingVehicle}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <FormTextField
                  control={intakeForm.control}
                  name="make"
                  label={t("pos.vehicles.make")}
                  disabled={isExistingVehicle}
                />
                <FormTextField
                  control={intakeForm.control}
                  name="model"
                  label={t("pos.vehicles.model")}
                  disabled={isExistingVehicle}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <FormTextField
                  control={intakeForm.control}
                  name="year"
                  label={t("pos.vehicles.year")}
                  type="number"
                  min={0}
                  disabled={isExistingVehicle}
                />
                <FormTextField
                  control={intakeForm.control}
                  name="color"
                  label={t("pos.vehicles.color")}
                  disabled={isExistingVehicle}
                />
              </div>

              <JobCommonFields form={intakeForm} />
              <ApiErrorAlert error={error} />
              <FormActions isPending={isPending} onClose={onClose} />
            </form>
          </Form>
        )}
      </div>
    </PosModal>
  );
}

function JobCommonFields<T extends JobCommonFieldValues>({
  form,
}: {
  form: UseFormReturn<T>;
}) {
  const { t } = useTranslation();
  return (
    <>
      <FormTextareaField
        control={form.control}
        name={"complaint" as FieldPath<T>}
        label={t("pos.jobCards.complaint")}
        rows={3}
      />
      <FormTextareaField
        control={form.control}
        name={"diagnosis" as FieldPath<T>}
        label={t("pos.jobCards.diagnosis")}
        rows={2}
      />
      <FormTextField
        control={form.control}
        name={"odometerIn" as FieldPath<T>}
        label={t("pos.jobCards.odometerIn")}
        type="number"
        min={0}
      />
      <FormTextareaField
        control={form.control}
        name={"notes" as FieldPath<T>}
        label={t("pos.jobCards.notes")}
        rows={2}
      />
    </>
  );
}

function FormActions({
  isPending,
  onClose,
}: {
  isPending: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex justify-end gap-2 pt-2">
      <Button type="button" variant="outline" onClick={onClose}>
        {t("pos.common.cancel")}
      </Button>
      <Button type="submit" disabled={isPending}>
        {t("pos.jobCards.intake.submit")}
      </Button>
    </div>
  );
}
