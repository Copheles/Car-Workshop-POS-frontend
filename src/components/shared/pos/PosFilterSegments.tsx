import { cn } from "@/lib/utils";

export function PosFilterSegments<T extends string>({
  value,
  options,
  onChange,
  getLabel,
  ariaLabel,
  className,
}: {
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  getLabel: (value: T) => string;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex shrink-0 rounded-lg border border-border/70 bg-muted/50 p-1",
        className,
      )}
    >
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm",
              active
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {getLabel(option)}
          </button>
        );
      })}
    </div>
  );
}
