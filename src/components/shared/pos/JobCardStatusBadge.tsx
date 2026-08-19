import { useTranslation } from "react-i18next";
import type { JobCardStatus } from "@/types/api";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<JobCardStatus, string> = {
  OPEN: "bg-primary/10 text-primary",
  IN_PROGRESS: "bg-warning text-warning-foreground",
  WAITING_PARTS: "bg-muted text-muted-foreground",
  COMPLETED: "bg-success text-success-foreground",
  INVOICED: "bg-accent text-accent-foreground ring-1 ring-primary/20",
  CANCELLED: "bg-destructive/10 text-destructive",
};

const STATUS_BORDER: Record<JobCardStatus, string> = {
  OPEN: "border-l-primary",
  IN_PROGRESS: "border-l-amber-500",
  WAITING_PARTS: "border-l-muted-foreground/40",
  COMPLETED: "border-l-emerald-600",
  INVOICED: "border-l-primary",
  CANCELLED: "border-l-destructive",
};

export function JobCardStatusBadge({
  status,
  className,
}: {
  status: JobCardStatus;
  className?: string;
}) {
  const { t } = useTranslation();

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
        STATUS_STYLES[status],
        className,
      )}
    >
      {t(`pos.jobCards.status.${status}`)}
    </span>
  );
}

export function jobCardStatusBorderClass(status: JobCardStatus): string {
  return STATUS_BORDER[status];
}
