import type { PosProduct } from "@/types/api";
import { resolveUnitPrice } from "@/lib/wholesalePrice";

export interface CartLine {
  product: PosProduct;
  quantity: number;
  unitPrice?: number;
  discount?: number;
  priceOverridden?: boolean;
}

export function getResolvedUnitPrice(line: CartLine): number {
  if (line.priceOverridden && line.unitPrice !== undefined) {
    return line.unitPrice;
  }
  return resolveUnitPrice(
    line.product.sellingPrice,
    line.product.wholesaleTiers ?? [],
    line.quantity,
  ).unitPrice;
}

export function getActiveTierMinQuantity(line: CartLine): number | null {
  if (line.priceOverridden) return null;
  return resolveUnitPrice(
    line.product.sellingPrice,
    line.product.wholesaleTiers ?? [],
    line.quantity,
  ).tierMinQuantity;
}

export function getUnitPrice(line: CartLine): number {
  return getResolvedUnitPrice(line);
}

export function getLineDiscount(line: CartLine): number {
  return line.discount ?? line.product.discount;
}

export function getLineFinalPrice(line: CartLine): number {
  return Math.max(getUnitPrice(line) - getLineDiscount(line), 0);
}

export function calcLineTotal(line: CartLine): number {
  return getLineFinalPrice(line) * line.quantity;
}

export function calcCartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + calcLineTotal(line), 0);
}

export function calcItemDiscountTotal(lines: CartLine[]): number {
  return lines.reduce(
    (sum, line) => sum + getLineDiscount(line) * line.quantity,
    0,
  );
}

export function calcNetTotal(
  lines: CartLine[],
  orderDiscount = 0,
  deliveryFee = 0,
  taxAmount = 0,
): number {
  return Math.max(
    calcCartSubtotal(lines) - orderDiscount + deliveryFee + taxAmount,
    0,
  );
}

export function normalizeCartLine(line: CartLine): CartLine {
  if (line.priceOverridden) {
    return line;
  }
  return {
    ...line,
    unitPrice: undefined,
    product: {
      ...line.product,
      wholesaleTiers: line.product.wholesaleTiers ?? [],
    },
  };
}

export function normalizeCartLines(lines: CartLine[]): CartLine[] {
  return lines.map(normalizeCartLine);
}
