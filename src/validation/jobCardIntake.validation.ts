import { z } from "zod";
import { optionalString } from "@/validation/common.validation";

export const getJobCardIntakeSchema = (
  t: (key: string) => string,
  requireNewVehicleDetails: boolean,
) =>
  z
    .object({
      plateNumber: z.string().trim().min(1, t("pos.validation.plateRequired")),
      customerName: z
        .string()
        .trim()
        .min(1, t("pos.validation.nameRequired")),
      customerPhone: optionalString(64),
      make: z.string(),
      model: z.string(),
      year: z.number().int().min(0).optional(),
      color: optionalString(64),
      vin: optionalString(32),
      complaint: z
        .string()
        .trim()
        .min(1, t("pos.validation.complaintRequired"))
        .max(1000),
      diagnosis: optionalString(1000),
      notes: optionalString(1000),
      odometerIn: z
        .number()
        .int()
        .min(0, t("pos.validation.minZero"))
        .nullable()
        .optional(),
    })
    .superRefine((data, ctx) => {
      if (!requireNewVehicleDetails) {
        return;
      }
      if (!data.make.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("pos.validation.makeRequired"),
          path: ["make"],
        });
      }
      if (!data.model.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("pos.validation.modelRequired"),
          path: ["model"],
        });
      }
    });

export type JobCardIntakeFormValues = z.infer<
  ReturnType<typeof getJobCardIntakeSchema>
>;
