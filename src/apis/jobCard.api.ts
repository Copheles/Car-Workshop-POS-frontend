import { axiosClient } from "@/lib/axios";
import { normalizePaginated } from "@/lib/pagination";
import { toQueryString } from "@/lib/queryParams";
import type {
  InvoiceJobCardInput,
  JobCard,
  JobCardInput,
  JobCardIntakeInput,
  JobCardItemInput,
  JobCardStatus,
  OrderDetail,
  PaginatedResponse,
  UpdateJobCardInput,
  UpdateJobCardItemInput,
} from "@/types/api";

export interface ListJobCardsParams {
  search?: string;
  customerId?: string;
  vehicleId?: string;
  status?: JobCardStatus;
  queue?: "all" | "open" | "invoiced";
  fromDate?: string;
  toDate?: string;
  historyOnly?: boolean;
  page?: number;
  limit?: number;
}

export async function listJobCards(
  params: ListJobCardsParams = {},
): Promise<PaginatedResponse<JobCard>> {
  const { data } = await axiosClient.get<unknown>(
    `/api/job-cards${toQueryString(params)}`,
  );
  return normalizePaginated<JobCard>(data, params);
}

export async function getJobCard(id: string): Promise<JobCard> {
  const { data } = await axiosClient.get<JobCard>(`/api/job-cards/${id}`);
  return data;
}

export async function createJobCard(input: JobCardInput): Promise<JobCard> {
  const { data } = await axiosClient.post<JobCard>("/api/job-cards", input);
  return data;
}

export async function createJobCardIntake(
  input: JobCardIntakeInput,
): Promise<JobCard> {
  const { data } = await axiosClient.post<JobCard>(
    "/api/job-cards/intake",
    input,
  );
  return data;
}

export async function updateJobCard(
  id: string,
  input: UpdateJobCardInput,
): Promise<JobCard> {
  const { data } = await axiosClient.patch<JobCard>(
    `/api/job-cards/${id}`,
    input,
  );
  return data;
}

export async function addJobCardItem(
  jobCardId: string,
  input: JobCardItemInput,
): Promise<JobCard> {
  const { data } = await axiosClient.post<JobCard>(
    `/api/job-cards/${jobCardId}/items`,
    input,
  );
  return data;
}

export async function updateJobCardItem(
  jobCardId: string,
  itemId: string,
  input: UpdateJobCardItemInput,
): Promise<JobCard> {
  const { data } = await axiosClient.patch<JobCard>(
    `/api/job-cards/${jobCardId}/items/${itemId}`,
    input,
  );
  return data;
}

export async function deleteJobCardItem(
  jobCardId: string,
  itemId: string,
): Promise<void> {
  await axiosClient.delete(`/api/job-cards/${jobCardId}/items/${itemId}`);
}

export interface InvoiceJobCardResponse {
  jobCard: JobCard;
  order: OrderDetail;
}

export async function invoiceJobCard(
  jobCardId: string,
  input: InvoiceJobCardInput,
): Promise<InvoiceJobCardResponse> {
  const { data } = await axiosClient.post<InvoiceJobCardResponse>(
    `/api/job-cards/${jobCardId}/invoice`,
    input,
  );
  return data;
}
