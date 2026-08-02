export type WholesaleTier = {
  minQuantity: number;
  unitPrice: number;
};

export type ResolveUnitPriceResult = {
  unitPrice: number;
  tierMinQuantity: number | null;
};

export function resolveUnitPrice(
  retailPrice: number,
  tiers: WholesaleTier[],
  quantity: number,
): ResolveUnitPriceResult {
  if (!tiers.length || quantity < 2) {
    return { unitPrice: retailPrice, tierMinQuantity: null };
  }

  const sorted = [...tiers].sort((a, b) => b.minQuantity - a.minQuantity);
  for (const tier of sorted) {
    if (quantity >= tier.minQuantity) {
      return { unitPrice: tier.unitPrice, tierMinQuantity: tier.minQuantity };
    }
  }

  return { unitPrice: retailPrice, tierMinQuantity: null };
}

export function getLowestWholesaleTierHint(tiers: WholesaleTier[]): WholesaleTier | null {
  if (!tiers.length) return null;
  return [...tiers].sort((a, b) => a.minQuantity - b.minQuantity)[0] ?? null;
}
