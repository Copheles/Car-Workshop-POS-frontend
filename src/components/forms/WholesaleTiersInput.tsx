import { Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { WholesaleTierFormValues } from "@/validation/wholesale.validation";

interface WholesaleTiersInputProps {
  tiers: WholesaleTierFormValues[];
  onChange: (tiers: WholesaleTierFormValues[]) => void;
  tierErrors?: Record<number, { minQuantity?: string; unitPrice?: string }>;
}

export function WholesaleTiersInput({
  tiers,
  onChange,
  tierErrors = {},
}: WholesaleTiersInputProps) {
  const { t } = useTranslation();

  function updateTier(
    index: number,
    patch: Partial<WholesaleTierFormValues>,
  ) {
    onChange(
      tiers.map((tier, i) => (i === index ? { ...tier, ...patch } : tier)),
    );
  }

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
          onClick={() =>
            onChange([...tiers, { minQuantity: 5, unitPrice: 0 }])
          }
        >
          <Plus className="size-4" />
          {t("pos.products.addWholesaleTier")}
        </Button>
      </div>

      {tiers.length === 0 ? (
        <p className="mt-3 text-xs text-muted-foreground">
          {t("pos.products.noWholesaleTiers")}
        </p>
      ) : (
        <div className="mt-3 space-y-2">
          {tiers.map((tier, index) => (
            <div
              key={`tier-${index}`}
              className="grid grid-cols-[1fr_1fr_auto] items-start gap-2"
            >
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  {t("pos.products.minQuantity")}
                </label>
                <Input
                  type="number"
                  min={2}
                  value={tier.minQuantity}
                  onChange={(event) =>
                    updateTier(index, {
                      minQuantity: Number(event.target.value),
                    })
                  }
                />
                {tierErrors[index]?.minQuantity && (
                  <p className="text-xs font-medium text-destructive">
                    {tierErrors[index]?.minQuantity}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  {t("pos.products.tierUnitPrice")}
                </label>
                <Input
                  type="number"
                  min={0}
                  value={tier.unitPrice}
                  onChange={(event) =>
                    updateTier(index, { unitPrice: Number(event.target.value) })
                  }
                />
                {tierErrors[index]?.unitPrice && (
                  <p className="text-xs font-medium text-destructive">
                    {tierErrors[index]?.unitPrice}
                  </p>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="mt-6 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => onChange(tiers.filter((_, i) => i !== index))}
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
