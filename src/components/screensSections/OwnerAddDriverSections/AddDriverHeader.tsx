import { Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { AddDriverScreen } from "@/hooks/useAddDriver";
import { colors } from "@/utils/theme";

export function AddDriverHeader({
  screen,
  onBack,
}: {
  screen: AddDriverScreen;
  /** Unsaved-changes-guarded close; falls back to a plain pop. */
  onBack?: () => void;
}) {
  const { t, router } = screen;

  return (
    <View className="flex-row items-center gap-3 px-4 pt-3 pb-3">
      <Ripple
        onPress={onBack ?? (() => router.back())}
        accessibilityLabel={t("common.close")}
        className="w-10 h-10 rounded-full bg-card border border-border items-center justify-center"
      >
        <Icon name="close" size={19} color={colors.text} />
      </Ripple>
      <View className="flex-1">
        <Text className="text-xl font-bold text-text">{t("owner.addDriverTitle")}</Text>
        <Text className="text-sm text-secText mt-0.5">{t("owner.addDriverSub")}</Text>
      </View>
    </View>
  );
}
