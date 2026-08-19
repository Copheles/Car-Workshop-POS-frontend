import { axiosClient } from "@/lib/axios";

export async function exportDatabaseBackup(): Promise<{
  blob: Blob;
  filename: string;
}> {
  const response = await axiosClient.get<Blob>("/api/settings/database/export", {
    responseType: "blob",
  });

  const disposition = response.headers["content-disposition"];
  let filename = "car-workshop-pos-backup.db";
  if (typeof disposition === "string") {
    const match = disposition.match(/filename="([^"]+)"/);
    if (match?.[1]) filename = match[1];
  }

  return { blob: response.data, filename };
}

export type ImportDatabaseBackupResponse = {
  ok: boolean;
  backupPath: string;
  requiresRestart: boolean;
  message: string;
};

export async function importDatabaseBackup(
  file: File,
): Promise<ImportDatabaseBackupResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await axiosClient.post<ImportDatabaseBackupResponse>(
    "/api/settings/database/import",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return data;
}
