import { z } from "zod";
import { optionalString } from "@/validation/common.validation";

export const getServiceCatalogSchema = (t: (key: string) => string) =>
  z.object({
    name: z
      .string()
      .min(1, t("pos.validation.nameRequired"))
      .max(128, t("pos.validation.max128")),
    code: z
      .string()
      .min(1, t("pos.validation.codeRequired"))
      .max(64, t("pos.validation.max64")),
    sellingPrice: z.number().min(0, t("pos.validation.minZero")),
    description: optionalString(1000),
    estimatedMinutes: z
      .number()
      .int()
      .min(0, t("pos.validation.minZero"))
      .nullable()
      .optional(),
  });

export type ServiceCatalogFormValues = z.infer<
  ReturnType<typeof getServiceCatalogSchema>
>;
