import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addJobCardItem,
  createJobCard,
  createJobCardIntake,
  deleteJobCardItem,
  getJobCard,
  invoiceJobCard,
  listJobCards,
  updateJobCard,
  updateJobCardItem,
  type ListJobCardsParams,
} from "@/apis/jobCard.api";
import type {
  InvoiceJobCardInput,
  JobCardIntakeInput,
  JobCardInput,
  JobCardItemInput,
  UpdateJobCardInput,
  UpdateJobCardItemInput,
} from "@/types/api";
import { STALE_TIME } from "@/lib/queryConfig";
import { queryKeys } from "@/lib/queryKeys";

export function useJobCards(
  params: ListJobCardsParams,
  options: { enabled?: boolean } = {},
) {
  const { enabled = true } = options;
  return useQuery({
    queryKey: queryKeys.jobCards.list(params),
    queryFn: () => listJobCards(params),
    staleTime: STALE_TIME.transactional,
    placeholderData: (prev) => prev,
    enabled,
  });
}

export function useJobCard(id: string | null) {
  return useQuery({
    queryKey: queryKeys.jobCards.detail(id ?? ""),
    queryFn: () => getJobCard(id!),
    enabled: Boolean(id),
    staleTime: STALE_TIME.transactional,
  });
}

export function useJobCardMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.jobCards.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.stock.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.pos.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
  };

  const invalidateCatalog = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.customers.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all });
  };

  const create = useMutation({
    mutationFn: (input: JobCardInput) => createJobCard(input),
    onSuccess: invalidate,
  });

  const createIntake = useMutation({
    mutationFn: (input: JobCardIntakeInput) => createJobCardIntake(input),
    onSuccess: () => {
      invalidate();
      invalidateCatalog();
    },
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateJobCardInput }) =>
      updateJobCard(id, input),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.jobCards.detail(data.id), data);
      invalidate();
    },
  });

  const addItem = useMutation({
    mutationFn: ({
      jobCardId,
      input,
    }: {
      jobCardId: string;
      input: JobCardItemInput;
    }) => addJobCardItem(jobCardId, input),
    onSuccess: invalidate,
  });

  const updateItem = useMutation({
    mutationFn: ({
      jobCardId,
      itemId,
      input,
    }: {
      jobCardId: string;
      itemId: string;
      input: UpdateJobCardItemInput;
    }) => updateJobCardItem(jobCardId, itemId, input),
    onSuccess: invalidate,
  });

  const removeItem = useMutation({
    mutationFn: ({
      jobCardId,
      itemId,
    }: {
      jobCardId: string;
      itemId: string;
    }) => deleteJobCardItem(jobCardId, itemId),
    onSuccess: invalidate,
  });

  const invoice = useMutation({
    mutationFn: ({
      jobCardId,
      input,
    }: {
      jobCardId: string;
      input: InvoiceJobCardInput;
    }) => invoiceJobCard(jobCardId, input),
    onSuccess: invalidate,
  });

  return { create, createIntake, update, addItem, updateItem, removeItem, invoice };
}
