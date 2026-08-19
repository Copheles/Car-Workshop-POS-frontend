import { formatMoney, toMoney } from "@/lib/format";
import {
  receiptItemNameClassName,
  receiptUnitAfterDiscount,
  shouldShowReceiptQtyLine,
  type ReceiptLineItem,
} from "@/lib/receiptDisplay";
import { cn } from "@/lib/utils";
type ReceiptItemLinesProps = {
  items: ReceiptLineItem[];
  className?: string;
  listClassName?: string;
};

export function ReceiptItemLines({
  items,
  className,
  listClassName,
}: ReceiptItemLinesProps) {
  return (
    <ul className={cn("space-y-2", listClassName, className)}>
      {items.map((item, idx) => (
        <li key={idx} className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className={receiptItemNameClassName}>{item.productName}</p>
            {shouldShowReceiptQtyLine(item) && (
              <p className="text-xs tabular-nums text-muted-foreground">
                {item.quantity} {"\u00d7"}{" "}
                {formatMoney(toMoney(receiptUnitAfterDiscount(item)))}
              </p>
            )}
          </div>
          <span className="shrink-0 font-medium tabular-nums text-foreground">
            {formatMoney(toMoney(item.totalAmount))}
          </span>
        </li>
      ))}
    </ul>
  );
}
