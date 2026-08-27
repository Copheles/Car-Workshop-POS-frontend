import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ApiErrorAlert } from "@/components/forms/ApiErrorAlert";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextField } from "@/components/forms/FormTextField";
import { FormTextareaField } from "@/components/forms/FormTextareaField";
import { PosModal } from "@/components/shared/pos/PosModal";
import { ProductCombobox } from "@/components/shared/pos/ProductCombobox";
import { SupplierCombobox } from "@/components/shared/pos/SupplierCombobox";
import { useStockMovementMutation } from "@/hooks/useStock";
import { todayISO } from "@/lib/format";
import {
  getStockMovementSchema,
  type StockMovementFormValues,
} from "@/validation/stock.validation";
import type { StockMovementType } from "@/apis/stockMovement.api";

export interface RestockInitialProduct {
  productId: string;
  name: string;
  code: string;
}

interface RestockModalProps {
  onClose: () => void;
  initialProduct?: RestockInitialProduct;
  onSuccess?: () => void;
}

function resolveSubmitType(
  type: StockMovementFormValues["type"],
): Extract<StockMovementType, "IN" | "OUT" | "OUT_RETURN"> {
  if (type === "OUT") return "OUT";
  if (type === "OUT_RETURN") return "OUT_RETURN";
  return "IN";
}

export function RestockModal({
  onClose,
  initialProduct,
  onSuccess,
}: RestockModalProps) {
  const { t } = useTranslation();
  const mutation = useStockMovementMutation();
  const [selectedLabel, setSelectedLabel] = useState(
    initialProduct ? `${initialProduct.name} (${initialProduct.code})` : "",
  );
  const [supplierLabel, setSupplierLabel] = useState("");

  const schema = useMemo(() => getStockMovementSchema(t), [t]);
  const form = useForm<StockMovementFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      productId: initialProduct?.productId ?? "",
      type: "IN",
      quantity: 1,
      buyPrice: null,
      purchaseDate: todayISO(),
      supplierId: null,
      note: "",
    },
  });

  const movementType = form.watch("type");
  const isIn = movementType === "IN";
  const isOut = movementType === "OUT";
  const isOutReturn = movementType === "OUT_RETURN";

  const typeOptions = useMemo(
    () => [
      { value: "IN", label: t("pos.stock.movementTypes.IN") },
      { value: "OUT", label: t("pos.stock.movementTypes.OUT") },
      {
        value: "OUT_RETURN",
        label: t("pos.stock.movementTypes.OUT_RETURN"),
      },
    ],
    [t],
  );

  function onSubmit(values: StockMovementFormValues) {
    const type = resolveSubmitType(values.type);
    mutation.mutate(
      {
        productId: values.productId,
        type,
        quantity: values.quantity,
        buyPrice: type === "IN" ? (values.buyPrice ?? null) : null,
        purchaseDate: values.purchaseDate,
        supplierId: type === "IN" ? (values.supplierId ?? null) : null,
        note: values.note || null,
      },
      {
        onSuccess: () => {
          onSuccess?.();
          onClose();
        },
      },
    );
  }

  const submitLabel = isOut
    ? t("pos.stock.stockOut")
    : isOutReturn
      ? t("pos.stock.stockOutReturn")
      : t("pos.stock.restock");

  return (
    <PosModal
      title={t("pos.stock.restockTitle")}
      description={t("pos.stock.restockDescription")}
      onClose={onClose}
      closeLabel={t("pos.common.cancel")}
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-4 grid gap-4 sm:grid-cols-2"
        >
          <FormField
            control={form.control}
            name="productId"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel className="text-xs font-semibold text-muted-foreground">
                  {t("pos.stock.product")}
                </FormLabel>
                <FormControl>
                  <ProductCombobox
                    value={field.value}
                    selectedLabel={selectedLabel}
                    disabled={Boolean(initialProduct)}
                    onChange={(productId, product) => {
                      field.onChange(productId);
                      setSelectedLabel(`${product.name} (${product.code})`);
                    }}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />
          <FormSelect
            control={form.control}
            name="type"
            label={t("pos.stock.movementType")}
            options={typeOptions}
            itemClassName="sm:col-span-2"
          />
          {isIn && (
            <FormField
              control={form.control}
              name="supplierId"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel className="text-xs font-semibold text-muted-foreground">
                    {t("pos.stock.supplier")}
                  </FormLabel>
                  <FormControl>
                    <SupplierCombobox
                      value={field.value ?? null}
                      selectedLabel={supplierLabel}
                      onChange={(supplierId, supplier) => {
                        field.onChange(supplierId);
                        setSupplierLabel(supplier?.name ?? "");
                      }}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
          )}
          <FormTextField
            control={form.control}
            name="quantity"
            label={t("pos.stock.qty")}
            type="number"
            min={1}
          />
          {isIn && (
            <FormTextField
              control={form.control}
              name="buyPrice"
              label={t("pos.stock.buyPrice")}
              type="number"
              min={0}
            />
          )}
          <FormField
            control={form.control}
            name="purchaseDate"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel className="text-xs font-semibold text-muted-foreground">
                  {isOut || isOutReturn
                    ? t("pos.stock.movementDate")
                    : t("pos.stock.purchaseDate")}
                </FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    value={field.value ?? ""}
                    onChange={(event) => field.onChange(event.target.value)}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />
          <div className="sm:col-span-2">
            <FormTextareaField
              control={form.control}
              name="note"
              label={t("pos.members.note")}
              rows={3}
            />
          </div>
          <div className="sm:col-span-2">
            <ApiErrorAlert error={mutation.error} />
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <Button type="submit" disabled={mutation.isPending}>
              {submitLabel}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              {t("pos.common.cancel")}
            </Button>
          </div>
        </form>
      </Form>
    </PosModal>
  );
}
