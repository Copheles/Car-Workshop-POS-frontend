import type { PaginatedResponse, PaginationMeta } from "@/types/api";

type PaginatedLike = {
  meta?: Partial<PaginationMeta> | null;
};

export function getTotalPages(data: PaginatedLike | undefined | null): number {
  const pages = data?.meta?.totalPages;
  return typeof pages === "number" && pages >= 1 ? pages : 1;
}

export function getTotalCount(data: PaginatedLike | undefined | null): number | undefined {
  const total = data?.meta?.total;
  return typeof total === "number" ? total : undefined;
}

export function clampPageToTotalPages(
  page: number,
  data: PaginatedLike | undefined | null,
): number {
  return Math.min(Math.max(1, page), getTotalPages(data));
}

export interface PageParams {
  page?: number;
  limit?: number;
}

/**
 * Guarantees a usable `{ items, meta }` shape for list endpoints. A response body can
 * legitimately be empty (304 revalidation, aborted transfer, proxy hiccup), and every list
 * screen reads `items.length` during render, so an unchecked body crashes the whole page.
 */
export function normalizePaginated<T>(
  data: unknown,
  params: PageParams = {},
  itemsFallback: T[] = [],
): PaginatedResponse<T> {
  const fallbackPage = numberOr(params.page, 1);
  const fallbackLimit = numberOr(params.limit, 20);

  const record =
    data && typeof data === "object" && !Array.isArray(data)
      ? (data as { items?: unknown; meta?: Record<string, unknown> | null })
      : null;

  const items = Array.isArray(data)
    ? (data as T[])
    : Array.isArray(record?.items)
      ? (record?.items as T[])
      : itemsFallback;

  const meta = record?.meta ?? null;
  const page = positiveOr(meta?.page, fallbackPage);
  const limit = positiveOr(meta?.limit, fallbackLimit);
  const total =
    typeof meta?.total === "number" && Number.isFinite(meta.total) && meta.total >= 0
      ? meta.total
      : items.length;
  const totalPages = positiveOr(
    meta?.totalPages,
    Math.max(1, Math.ceil(total / Math.max(1, limit))),
  );

  return { items, meta: { page, limit, total, totalPages } };
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function positiveOr(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 1
    ? value
    : fallback;
}
