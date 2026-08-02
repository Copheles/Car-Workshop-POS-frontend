import { z } from "zod";
import { optionalString, paymentTypeSchema } from "@/validation/common.validation";

export const getJobCardSchema = (t: (key: string) => string) =>
  z.object({
    customerId: z.string().min(1, t("pos.validation.customerRequired")),
    vehicleId: z.string().min(1, t("pos.validation.vehicleRequired")),
    complaint: z
      .string()
      .min(1, t("pos.validation.complaintRequired"))
      .max(1000),
    diagnosis: optionalString(1000),
    notes: optionalString(1000),
    odometerIn: z.number().int().min(0, t("pos.validation.minZero")).nullable().optional(),
  });

export type JobCardFormValues = z.infer<ReturnType<typeof getJobCardSchema>>;

export const getJobCardPartItemSchema = (t: (key: string) => string) =>
  z.object({
    productId: z.string().min(1, t("pos.validation.productRequired")),
    quantity: z.number().int().min(1, t("pos.validation.quantityMin")),
    unitPrice: z.number().min(0, t("pos.validation.minZero")).optional(),
    discount: z.number().min(0, t("pos.validation.minZero")).optional(),
  });

export type JobCardPartItemFormValues = z.infer<
  ReturnType<typeof getJobCardPartItemSchema>
>;

export const getJobCardLaborItemSchema = (t: (key: string) => string) =>
  z.object({
    serviceCatalogId: z
      .string()
      .min(1, t("pos.validation.serviceCatalogRequired")),
    quantity: z.number().int().min(1, t("pos.validation.quantityMin")),
    unitPrice: z.number().min(0, t("pos.validation.minZero")).optional(),
    discount: z.number().min(0, t("pos.validation.minZero")).optional(),
  });

export type JobCardLaborItemFormValues = z.infer<
  ReturnType<typeof getJobCardLaborItemSchema>
>;

export const getJobCardInvoiceSchema = (t: (key: string) => string) =>
  z.object({
    paymentType: paymentTypeSchema,
    paidAmount: z.number().min(0, t("pos.validation.minZero")),
    orderDiscount: z.number().min(0, t("pos.validation.minZero")).optional(),
    taxAmount: z.number().min(0, t("pos.validation.minZero")).optional(),
    notes: optionalString(1000),
  });

export type JobCardInvoiceFormValues = z.infer<
  ReturnType<typeof getJobCardInvoiceSchema>
>;
