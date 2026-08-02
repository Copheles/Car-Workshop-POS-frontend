import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createServiceCatalogItem,
  deleteServiceCatalogItem,
  listServiceCatalog,
  updateServiceCatalogItem,
  type ListServiceCatalogParams,
} from "@/apis/serviceCatalog.api";
import type { ServiceCatalogInput, ServiceCatalogItem } from "@/types/api";
import { STALE_TIME } from "@/lib/queryConfig";
import { queryKeys } from "@/lib/queryKeys";

export function useServiceCatalog(
  params: ListServiceCatalogParams,
  options: { enabled?: boolean } = {},
) {
  const { enabled = true } = options;
  return useQuery({
    queryKey: queryKeys.serviceCatalog.list(params),
    queryFn: () => listServiceCatalog(params),
    staleTime: STALE_TIME.catalog,
    placeholderData: (prev) => prev,
    enabled,
  });
}

export function useServiceCatalogMutations() {
  const queryClient = useQueryClient();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.serviceCatalog.all });

  const create = useMutation({
    mutationFn: (input: ServiceCatalogInput) => createServiceCatalogItem(input),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Partial<ServiceCatalogInput>;
    }) => updateServiceCatalogItem(id, input),
    onMutate: async ({ id, input }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.serviceCatalog.all,
      });
      const snapshots = queryClient.getQueriesData<{
        items: ServiceCatalogItem[];
      }>({ queryKey: queryKeys.serviceCatalog.all });

      snapshots.forEach(([key, data]) => {
        if (!data) return;
        queryClient.setQueryData(key, {
          ...data,
          items: data.items.map((item) =>
            item.id === id ? { ...item, ...input } : item,
          ),
        });
      });

      return { snapshots };
    },
    onError: (_err, _vars, ctx) => {
      ctx?.snapshots.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteServiceCatalogItem(id),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}
