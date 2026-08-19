import { z } from "zod";

export const getDateRangeFilterSchema = (t: (key: string) => string) =>
  z
    .object({
      search: z.string().optional().or(z.literal("")),
      fromDate: z.string().optional().or(z.literal("")),
      toDate: z.string().optional().or(z.literal("")),
    })
    .refine(
      (data) => {
        const from = data.fromDate?.trim();
        const to = data.toDate?.trim();
        if (!from || !to) {
          return true;
        }
        return from <= to;
      },
      {
        message: t("pos.validation.dateRangeOrder"),
        path: ["toDate"],
      },
    );

export type DateRangeFilterValues = z.infer<
  ReturnType<typeof getDateRangeFilterSchema>
>;

export function isDateRangeFilterValid(
  t: (key: string) => string,
  fromDate: string,
  toDate: string,
): boolean {
  return getDateRangeFilterSchema(t).safeParse({
    search: "",
    fromDate,
    toDate,
  }).success;
}

export function getDateRangeFilterError(
  t: (key: string) => string,
  fromDate: string,
  toDate: string,
): string | null {
  const result = getDateRangeFilterSchema(t).safeParse({
    search: "",
    fromDate,
    toDate,
  });
  if (result.success) {
    return null;
  }
  const issue = result.error.issues.find((item) =>
    item.path.includes("toDate"),
  );
  return issue?.message ?? result.error.issues[0]?.message ?? null;
}

export const getDateFilterSchema = () =>
  z.object({
    date: z.string().min(1),
  });

export type DateFilterValues = z.infer<ReturnType<typeof getDateFilterSchema>>;

export const getSearchFilterSchema = () =>
  z.object({
    search: z.string().optional().or(z.literal("")),
  });

export type SearchFilterValues = z.infer<
  ReturnType<typeof getSearchFilterSchema>
>;
