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
import { FormTextField } from "@/components/forms/FormTextField";
import { FormTextareaField } from "@/components/forms/FormTextareaField";
import { PosModal } from "@/components/shared/pos/PosModal";
import { ProductCombobox } from "@/components/shared/pos/ProductCombobox";
import { useStockMovementMutation } from "@/hooks/useStock";
import { todayISO } from "@/lib/format";
import {
  getStockOutSchema,
  type StockOutFormValues,
} from "@/validation/stock.validation";

interface StockOutModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export function StockOutModal({ onClose, onSuccess }: StockOutModalProps) {
  const { t } = useTranslation();
  const mutation = useStockMovementMutation();
  const [selectedLabel, setSelectedLabel] = useState("");

  const schema = useMemo(() => getStockOutSchema(t), [t]);
  const form = useForm<StockOutFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      productId: "",
      quantity: 1,
      purchaseDate: todayISO(),
      note: "",
    },
  });

  function onSubmit(values: StockOutFormValues) {
    mutation.mutate(
      {
        productId: values.productId,
        type: "OUT",
        quantity: values.quantity,
        purchaseDate: values.purchaseDate,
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

  return (
    <PosModal
      title={t("pos.stock.stockOutTitle")}
      description={t("pos.stock.stockOutDescription")}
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
          <FormTextField
            control={form.control}
            name="quantity"
            label={t("pos.stock.qty")}
            type="number"
            min={1}
          />
          <FormField
            control={form.control}
            name="purchaseDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold text-muted-foreground">
                  {t("pos.stock.purchaseDate")}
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
              {t("pos.stock.stockOut")}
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
