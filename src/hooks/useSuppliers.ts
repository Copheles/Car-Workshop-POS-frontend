import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createSupplier,
  deleteSupplier,
  listSuppliers,
  updateSupplier,
  type ListSuppliersParams,
} from "@/apis/supplier.api";
import type { Supplier, SupplierInput } from "@/types/api";
import { STALE_TIME } from "@/lib/queryConfig";
import { queryKeys } from "@/lib/queryKeys";

export function useSuppliers(
  params: ListSuppliersParams,
  options: { enabled?: boolean } = {},
) {
  const { enabled = true } = options;
  return useQuery({
    queryKey: queryKeys.suppliers.list(params),
    queryFn: () => listSuppliers(params),
    staleTime: STALE_TIME.catalog,
    placeholderData: (prev) => prev,
    enabled,
  });
}

export function useSupplierMutations() {
  const queryClient = useQueryClient();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.all });

  const create = useMutation({
    mutationFn: (input: SupplierInput) => createSupplier(input),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<SupplierInput> }) =>
      updateSupplier(id, input),
    onMutate: async ({ id, input }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.suppliers.all });
      const snapshots = queryClient.getQueriesData<{
        items: Supplier[];
      }>({ queryKey: queryKeys.suppliers.all });

      snapshots.forEach(([key, data]) => {
        if (!data) return;
        queryClient.setQueryData(key, {
          ...data,
          items: data.items.map((s) =>
            s.id === id ? { ...s, ...input } : s,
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
    mutationFn: (id: string) => deleteSupplier(id),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}
