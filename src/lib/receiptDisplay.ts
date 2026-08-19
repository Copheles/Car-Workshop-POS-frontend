import type { OrderReceipt } from "@/types/api";

export type ReceiptLineItem = OrderReceipt["items"][number];

export function isLaborReceiptLine(item: ReceiptLineItem): boolean {
  return item.lineType === "LABOR";
}

export function shouldShowReceiptQtyLine(item: ReceiptLineItem): boolean {
  return !isLaborReceiptLine(item);
}

export const receiptItemNameClassName =
  "receipt-item-name break-words whitespace-normal text-foreground";

export function receiptUnitAfterDiscount(item: ReceiptLineItem): number {
  const unit = item.unitPrice - item.discount;
  return unit > 0 ? unit : 0;
}
