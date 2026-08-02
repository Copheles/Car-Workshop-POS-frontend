import { z } from "zod";
import { optionalString } from "@/validation/common.validation";

export const getVehicleSchema = (t: (key: string) => string) =>
  z.object({
    customerId: z.string().min(1, t("pos.validation.customerRequired")),
    plateNumber: z
      .string()
      .min(1, t("pos.validation.plateRequired"))
      .max(32, t("pos.validation.max64")),
    make: z
      .string()
      .min(1, t("pos.validation.makeRequired"))
      .max(64, t("pos.validation.max64")),
    model: z
      .string()
      .min(1, t("pos.validation.modelRequired"))
      .max(64, t("pos.validation.max64")),
    year: z.number().int().min(0).max(2100).optional(),
    color: optionalString(255),
    vin: optionalString(255),
    odometer: z.number().int().min(0, t("pos.validation.minZero")).optional(),
    note: optionalString(1000),
  });

export type VehicleFormValues = z.infer<ReturnType<typeof getVehicleSchema>>;
