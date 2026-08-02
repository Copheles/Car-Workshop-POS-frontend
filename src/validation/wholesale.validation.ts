import { z } from "zod";

export const wholesaleTierSchema = z.object({
  minQuantity: z.number().int().min(2),
  unitPrice: z.number().min(0),
});

export const wholesaleTiersSchema = z
  .array(wholesaleTierSchema)
  .superRefine((tiers, ctx) => {
    const seen = new Set<number>();
    tiers.forEach((tier, index) => {
      if (seen.has(tier.minQuantity)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "duplicate minQuantity",
          path: [index, "minQuantity"],
        });
      }
      seen.add(tier.minQuantity);
    });
  });

export type WholesaleTierFormValues = z.infer<typeof wholesaleTierSchema>;
