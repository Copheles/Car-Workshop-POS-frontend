import { z } from "zod";
import {
  optionalString,
  paymentTypeSchema,
} from "@/validation/common.validation";
import { wholesaleTiersSchema } from "@/validation/wholesale.validation";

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

export type ExpenseFormValues = z.infer<
  ReturnType<typeof getExpenseSchema>
>;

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

export type ProductFormValues = z.infer<
  ReturnType<typeof getProductSchema>
>;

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
