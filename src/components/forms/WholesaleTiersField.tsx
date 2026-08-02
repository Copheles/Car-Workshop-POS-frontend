import { Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { type Control, useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

interface WholesaleTiersFieldProps {
  // Shared across create/edit product forms with different field shapes.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<any>;
}

export function WholesaleTiersField({ control }: WholesaleTiersFieldProps) {
  const { t } = useTranslation();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "wholesaleTiers",
  });

  return (
    <div className="rounded-lg border border-border bg-muted/20 p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground">
            {t("pos.products.wholesaleTiers")}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("pos.products.wholesaleTiersHint")}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ minQuantity: 5, unitPrice: 0 })}
        >
          <Plus className="size-4" />
          {t("pos.products.addWholesaleTier")}
        </Button>
      </div>

      {fields.length === 0 ? (
        <p className="mt-3 text-xs text-muted-foreground">
          {t("pos.products.noWholesaleTiers")}
        </p>
      ) : (
        <div className="mt-3 space-y-2">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="grid grid-cols-[1fr_1fr_auto] items-start gap-2"
            >
              <FormField
                control={control}
                name={`wholesaleTiers.${index}.minQuantity`}
                render={({ field: minField }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-muted-foreground">
                      {t("pos.products.minQuantity")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={2}
                        value={minField.value ?? ""}
                        onChange={(event) =>
                          minField.onChange(Number(event.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name={`wholesaleTiers.${index}.unitPrice`}
                render={({ field: priceField }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-muted-foreground">
                      {t("pos.products.tierUnitPrice")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        value={priceField.value ?? ""}
                        onChange={(event) =>
                          priceField.onChange(Number(event.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="mt-6 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => remove(index)}
                aria-label={t("pos.common.delete")}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
