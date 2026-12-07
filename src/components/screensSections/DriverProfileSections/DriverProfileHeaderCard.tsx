import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { Driver } from "@/lib/api/types";

/** Who is driving — one line and an edit shortcut, same as the passenger card. */
export function DriverProfileHeaderCard({ driver }: { driver: Driver }) {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Card className="flex-row items-center gap-3 p-3">
      <Avatar
        initials={driver.initials}
        photo={driver.photo}
        size="lg"
        verified={Boolean(driver.online)}
      />
      <View className="flex-1">
        <Text className="text-lg font-bold text-text" numberOfLines={1}>
          {driver.name}
        </Text>
        <Text className="text-base text-secText mt-0.5">{t("driver.role")}</Text>
      </View>
      <Ripple
        onPress={() => router.push("/driver/edit-profile")}
        accessibilityLabel={t("driver.editProfile")}
        className="w-8 h-8 rounded-full bg-disable items-center justify-center"
      >
        <Icon name="edit" size={17} color="#64748B" />
      </Ripple>
    </Card>
  );
}
