import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createVehicle,
  deleteVehicle,
  listVehicles,
  updateVehicle,
  type ListVehiclesParams,
} from "@/apis/vehicle.api";
import type { Vehicle, VehicleInput } from "@/types/api";
import { STALE_TIME } from "@/lib/queryConfig";
import { queryKeys } from "@/lib/queryKeys";

export function useVehicles(
  params: ListVehiclesParams,
  options: { enabled?: boolean } = {},
) {
  const { enabled = true } = options;
  return useQuery({
    queryKey: queryKeys.vehicles.list(params),
    queryFn: () => listVehicles(params),
    staleTime: STALE_TIME.catalog,
    placeholderData: (prev) => prev,
    enabled,
  });
}

export function useVehicleMutations() {
  const queryClient = useQueryClient();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });

  const create = useMutation({
    mutationFn: (input: VehicleInput) => createVehicle(input),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<VehicleInput> }) =>
      updateVehicle(id, input),
    onMutate: async ({ id, input }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.vehicles.all });
      const snapshots = queryClient.getQueriesData<{
        items: Vehicle[];
      }>({ queryKey: queryKeys.vehicles.all });

      snapshots.forEach(([key, data]) => {
        if (!data) return;
        queryClient.setQueryData(key, {
          ...data,
          items: data.items.map((v) =>
            v.id === id ? { ...v, ...input } : v,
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
    mutationFn: (id: string) => deleteVehicle(id),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}
