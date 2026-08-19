import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { CheckCircle2, Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiErrorAlert } from "@/components/forms/ApiErrorAlert";
import {
  exportDatabaseBackup,
  importDatabaseBackup,
} from "@/apis/databaseBackup.api";

function SuccessNote({ message }: { message: string }) {
  return (
    <p className="flex items-center gap-2 rounded-lg bg-success px-3 py-2 text-sm font-medium text-success-foreground">
      <CheckCircle2 className="size-4 shrink-0" />
      {message}
    </p>
  );
}

export function DatabaseBackupPanel() {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [confirmReplace, setConfirmReplace] = useState(false);

  const exportMutation = useMutation({
    mutationFn: exportDatabaseBackup,
    onSuccess: ({ blob, filename }) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    },
  });

  const importMutation = useMutation({
    mutationFn: importDatabaseBackup,
    onSuccess: () => {
      setSelectedFile(null);
      setConfirmReplace(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
  });

  function handleFileSelect(file: File | undefined) {
    if (!file) return;
    setSelectedFile(file);
    setConfirmReplace(false);
    importMutation.reset();
  }

  return (
    <div className="mx-auto max-w-md space-y-3">
      <p className="text-sm text-muted-foreground">
        {t("pos.settings.databaseBackupDescription")}
      </p>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={exportMutation.isPending}
          onClick={() => exportMutation.mutate()}
        >
          <Download className="mr-2 size-4" />
          {exportMutation.isPending
            ? t("pos.settings.databaseExporting")
            : t("pos.settings.databaseExport")}
        </Button>
      </div>

      <ApiErrorAlert error={exportMutation.error} />

      <div className="space-y-2 border-t border-border pt-4">
        <p className="text-sm font-medium">{t("pos.settings.databaseImport")}</p>
        <p className="text-xs text-muted-foreground">
          {t("pos.settings.databaseImportHint")}
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".db,application/octet-stream"
          className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5"
          onChange={(event) =>
            handleFileSelect(event.target.files?.[0])
          }
        />
        {selectedFile && (
          <p className="text-xs text-muted-foreground">
            {t("pos.settings.databaseSelectedFile", {
              name: selectedFile.name,
            })}
          </p>
        )}
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={confirmReplace}
            onChange={(event) => setConfirmReplace(event.target.checked)}
          />
          <span>{t("pos.settings.databaseImportConfirm")}</span>
        </label>
        <Button
          type="button"
          variant="destructive"
          disabled={
            !selectedFile ||
            !confirmReplace ||
            importMutation.isPending
          }
          onClick={() => {
            if (selectedFile) importMutation.mutate(selectedFile);
          }}
        >
          <Upload className="mr-2 size-4" />
          {importMutation.isPending
            ? t("pos.settings.databaseImporting")
            : t("pos.settings.databaseImportSubmit")}
        </Button>
      </div>

      {importMutation.isSuccess && (
        <SuccessNote message={t("pos.settings.databaseImportSuccess")} />
      )}
      {importMutation.isSuccess && (
        <p className="text-xs text-muted-foreground">
          {t("pos.settings.databaseRestartNote")}
        </p>
      )}
      <ApiErrorAlert error={importMutation.error} />
    </div>
  );
}
