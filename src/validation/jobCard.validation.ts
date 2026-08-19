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

export const JOB_CARD_UPDATE_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "WAITING_PARTS",
  "COMPLETED",
  "CANCELLED",
] as const;

export type JobCardUpdateStatus = (typeof JOB_CARD_UPDATE_STATUSES)[number];

export const getJobCardUpdateSchema = (t: (key: string) => string) =>
  z.object({
    status: z.enum(JOB_CARD_UPDATE_STATUSES),
    complaint: z
      .string()
      .min(1, t("pos.validation.complaintRequired"))
      .max(1000),
    diagnosis: optionalString(1000),
    notes: optionalString(1000),
    odometerIn: z
      .number({ message: t("pos.validation.numberRequired") })
      .int()
      .min(0, t("pos.validation.minZero"))
      .nullable(),
  });

export type JobCardUpdateFormValues = z.infer<
  ReturnType<typeof getJobCardUpdateSchema>
>;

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
