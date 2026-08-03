import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Popover } from "radix-ui";
import { Check, ChevronDown, Loader2, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useCustomers } from "@/hooks/useCustomers";
import type { Customer } from "@/types/api";
import { cn } from "@/lib/utils";

interface CustomerComboboxProps {
  value: string;
  selectedLabel?: string;
  onChange: (customerId: string, customer: Customer | null) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  size?: "default" | "sm";
  allowWalkIn?: boolean;
}

export function CustomerCombobox({
  value,
  selectedLabel,
  onChange,
  placeholder,
  disabled,
  id,
  size = "default",
  allowWalkIn = true,
}: CustomerComboboxProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250);

  const query = useCustomers(
    { search: debouncedSearch || undefined, page: 1, limit: 20, isActive: true },
    { enabled: open },
  );
  const customers = query.data?.items ?? [];
  const walkInLabel = t("pos.sale.walkIn");

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          className={cn(
            "relative flex w-full min-w-0 items-center rounded-lg border border-input bg-background py-2 pl-3 pr-9 text-left leading-normal shadow-xs transition-all hover:border-ring/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50",
            size === "sm" ? "h-9 text-xs" : "h-10 text-sm",
          )}
        >
          <span
            className={cn(
              "min-w-0 flex-1 truncate",
              !selectedLabel && "text-muted-foreground",
            )}
          >
            {selectedLabel || placeholder || walkInLabel}
          </span>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          className="z-50 w-(--radix-popover-trigger-width) overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-md"
        >
          <div className="border-b border-border/60 p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                autoFocus
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("pos.customers.searchPlaceholder")}
                className="h-9 pl-9"
              />
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto p-1">
            {allowWalkIn && (
              <button
                type="button"
                onClick={() => {
                  onChange("", null);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm outline-none transition-colors hover:bg-muted focus-visible:bg-muted",
                  value === "" && "bg-muted/60",
                )}
              >
                <span className="flex size-4 shrink-0 items-center justify-center">
                  {value === "" && <Check className="size-4 text-primary" />}
                </span>
                <span className="min-w-0 flex-1 truncate font-medium text-foreground">
                  {walkInLabel}
                </span>
              </button>
            )}

            {allowWalkIn && value && (
              <button
                type="button"
                onClick={() => {
                  onChange("", null);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-muted-foreground outline-none transition-colors hover:bg-muted focus-visible:bg-muted"
              >
                <X className="size-4 shrink-0" />
                {t("pos.sale.clearCustomer")}
              </button>
            )}

            {query.isLoading && (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                {t("pos.common.loading")}
              </div>
            )}

            {!query.isLoading && customers.length === 0 && debouncedSearch && (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {t("pos.customers.empty")}
              </p>
            )}

            {!query.isLoading &&
              customers.map((customer) => {
                const isSelected = customer.id === value;
                return (
                  <button
                    key={customer.id}
                    type="button"
                    onClick={() => {
                      onChange(customer.id, customer);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm outline-none transition-colors hover:bg-muted focus-visible:bg-muted",
                      isSelected && "bg-muted/60",
                    )}
                  >
                    <span className="flex size-4 shrink-0 items-center justify-center">
                      {isSelected && <Check className="size-4 text-primary" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-foreground">
                        {customer.name}
                      </span>
                      {customer.phone && (
                        <span className="block truncate text-xs text-muted-foreground">
                          {customer.phone}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
