import { useTranslation } from "react-i18next";
import { EmptyState, PageHeader } from "@/components/shared/PageStates";
import { PosPageShell } from "@/components/shared/pos/PosPageShell";

export function SettingsPage() {
  const { t } = useTranslation();

  return (
    <PosPageShell>
      <PageHeader
        title={t("sidebar.menu.settings")}
        description={t("pos.settings.description")}
      />
      <EmptyState message={t("pos.pages.comingSoon")} />
    </PosPageShell>
  );
}
