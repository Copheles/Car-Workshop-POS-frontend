import { z } from "zod";
import { RECEIPT_PAPER_LIMITS } from "@/lib/printSettingsStorage";
import {
  optionalString,
  paymentTypeSchema,
} from "@/validation/common.validation";
import { wholesaleTiersSchema } from "@/validation/wholesale.validation";

export const getPasswordSchema = (t: (key: string) => string) =>
  z
    .object({
      currentPassword: z.string().min(1, t("pos.validation.passwordRequired")),
      newPassword: z
        .string()
        .min(6, t("pos.validation.passwordMin"))
        .max(128, t("pos.validation.max128")),
    })
    .refine((data) => data.currentPassword !== data.newPassword, {
      message: t("pos.validation.passwordDifferent"),
      path: ["newPassword"],
    });

export type PasswordFormValues = z.infer<ReturnType<typeof getPasswordSchema>>;

export const RECEIPT_PAPER_WIDTH_PRESETS = [58, 65, 80] as const;
export type ReceiptPaperWidthPreset =
  (typeof RECEIPT_PAPER_WIDTH_PRESETS)[number];

export const RECEIPT_PAPER_MODES = [
  "shopDefault",
  "58",
  "65",
  "80",
  "a4",
  "custom",
] as const;
export type ReceiptPaperMode = (typeof RECEIPT_PAPER_MODES)[number];

export const getReceiptPaperSchema = (t: (key: string) => string) =>
  z.object({
    mode: z.enum(RECEIPT_PAPER_MODES),
    customWidthMm: z
      .number({ message: t("pos.validation.numberRequired") })
      .min(RECEIPT_PAPER_LIMITS.minWidthMm, t("pos.validation.paperWidthRange"))
      .max(RECEIPT_PAPER_LIMITS.maxWidthMm, t("pos.validation.paperWidthRange")),
  });

export type ReceiptPaperFormValues = z.infer<
  ReturnType<typeof getReceiptPaperSchema>
>;

export const getShopSettingsSchema = (t: (key: string) => string) =>
  z.object({
    shopName: z
      .string()
      .min(1, t("pos.validation.nameRequired"))
      .max(128, t("pos.validation.max128")),
    shopAddress: z
      .string()
      .max(255, t("pos.validation.max128"))
      .optional()
      .or(z.literal("")),
    shopPhone: z
      .string()
      .max(128, t("pos.validation.max128"))
      .optional()
      .or(z.literal("")),
  });

export type ShopSettingsFormValues = z.infer<
  ReturnType<typeof getShopSettingsSchema>
>;

export const getExpenseSchema = (t: (key: string) => string) =>
  z.object({
    name: z
      .string()
      .min(1, t("pos.validation.nameRequired"))
      .max(128, t("pos.validation.max128")),
    amount: z.number().min(1, t("pos.validation.amountMin")),
    paymentType: paymentTypeSchema,
    expenseDate: z.string().min(1, t("pos.validation.dateRequired")),
    category: optionalString(64),
    note: optionalString(255),
  });

export type ExpenseFormValues = z.infer<ReturnType<typeof getExpenseSchema>>;

export const getProductSchema = (t: (key: string) => string) =>
  z.object({
    name: z
      .string()
      .min(1, t("pos.validation.nameRequired"))
      .max(128, t("pos.validation.max128")),
    code: z
      .string()
      .min(1, t("pos.validation.codeRequired"))
      .max(64, t("pos.validation.max64")),
    barcode: optionalString(255),
    sellingPrice: z.number().min(0, t("pos.validation.minZero")),
    discount: z.number().min(0, t("pos.validation.minZero")),
    topCategoryId: z.string().min(1, t("pos.validation.categoryRequired")),
    subCategoryId: z.string().min(1, t("pos.validation.categoryRequired")),
    initialStockQty: z.number().min(0, t("pos.validation.minZero")),
    buyPrice: z.number().min(0, t("pos.validation.minZero")),
    wholesaleTiers: wholesaleTiersSchema,
  });

export type ProductFormValues = z.infer<ReturnType<typeof getProductSchema>>;

export const productFormDefaults: ProductFormValues = {
  name: "",
  code: "",
  barcode: "",
  sellingPrice: 0,
  discount: 0,
  topCategoryId: "",
  subCategoryId: "",
  initialStockQty: 1,
  buyPrice: 0,
  wholesaleTiers: [],
};
