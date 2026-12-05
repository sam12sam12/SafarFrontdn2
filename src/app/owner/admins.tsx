import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AdminInviteSection } from "@/components/screensSections/AdminSections/AdminInviteSection";
import { AdminMembersSection } from "@/components/screensSections/AdminSections/AdminMembersSection";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAdminsQuery } from "@/lib/queries/adminsQueries";

export default function AdminsScreen() {
  const { t } = useTranslation();
  const query = useAdminsQuery();

  return (
    <Screen
      header={<AppHeader title={t("owner.adminsTitle")} subtitle={t("owner.adminsSubtitle")} />}
    >
      {query.isLoading ? (
        <View className="px-4 gap-3">
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-52 w-full rounded-lg" />
        </View>
      ) : query.isError ? (
        <EmptyState
          icon="error-outline"
          title={t("owner.adminsErrorTitle")}
          description={t("owner.adminsErrorBody")}
        />
      ) : query.data ? (
        <View className="px-4 gap-4 pb-10">
          <AdminMembersSection admins={query.data.admins} />
          <AdminInviteSection invites={query.data.invites} />
        </View>
      ) : null}
    </Screen>
  );
}
