import { useRouter } from "expo-router";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { useOwnerDriverProfile } from "@/hooks/useOwnerDriverProfile";
import { colors } from "@/utils/theme";

/** Back arrow, page title and the link into the roster editor. */
export function OwnerDriverHeader({
  profile,
}: {
  profile: ReturnType<typeof useOwnerDriverProfile>;
}) {
  const router = useRouter();
  const { t, driver } = profile;

  return (
    <View className="flex-row items-center gap-3 px-4 pt-3 pb-3">
      <Ripple
        onPress={() => router.back()}
        accessibilityLabel={t("owner.driverProfileTitle")}
        className="w-10 h-10 rounded-full bg-card border border-border items-center justify-center"
      >
        <Icon name="arrow-back" size={19} color={colors.text} />
      </Ripple>
      <Text className="text-xl font-bold text-text flex-1">{t("seats.driver")}</Text>
      <AppButton
        label={t("owner.edit")}
        onPress={() =>
          driver &&
          router.push({ pathname: "/owner/driver/edit/[id]", params: { id: driver.id } })
        }
        variant="outline"
        size="xs"
        pill
        icon="edit"
        iconPosition="left"
      />
    </View>
  );
}
