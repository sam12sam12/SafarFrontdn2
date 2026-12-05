import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { AdminMember } from "@/lib/api/adminsApi";

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => Array.from(part)[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** Who already runs the agency app: the permanent owner and promoted admins. */
export function AdminMembersSection({ admins }: { admins: AdminMember[] }) {
  const { t } = useTranslation();

  return (
    <View>
      <Text className="text-sm font-semibold text-secText uppercase tracking-[0.6px] mb-2">
        {t("owner.adminsList")}
      </Text>
      <Card className="p-0 overflow-hidden">
        {admins.map((admin, index) => (
          <View key={admin.id}>
            {index > 0 ? <View className="h-px bg-border ml-16" /> : null}
            <View className="flex-row items-center gap-3 px-4 py-3">
              <Avatar
                initials={initialsOf(admin.name)}
                size="sm"
                photo={admin.avatarUrl ? { uri: admin.avatarUrl } : undefined}
              />
              <View className="flex-1">
                <Text className="text-base font-semibold text-text" numberOfLines={1}>
                  {admin.name}
                </Text>
                <Text className="text-sm text-secText" numberOfLines={1}>
                  {admin.email}
                </Text>
              </View>
              <Badge
                label={admin.role === "owner" ? t("owner.adminOwnerBadge") : t("owner.adminBadge")}
                tone={admin.role === "owner" ? "blue" : "violet"}
              />
            </View>
          </View>
        ))}
        {admins.length === 0 ? (
          <Text className="text-sm text-secText px-4 py-5">{t("owner.adminsEmptyBody")}</Text>
        ) : null}
      </Card>
    </View>
  );
}
