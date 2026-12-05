import NetInfo from "@react-native-community/netinfo";
import { MotiView } from "moti";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCSSVariable } from "uniwind";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { useNetwork } from "@/contexts/network/networkContextValue";

/** floating offline banner — mounted by NetworkProvider itself whenever the
 * device has no usable connection, so no screen needs to remember to render
 * this. Sits above everything via `position: absolute`, anchored to the
 * bottom of the app so it never covers a header/title. */
export default function NetworkBanner() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { dismissBanner } = useNetwork();
  const [error] = useCSSVariable(["--color-error"]) as string[];

  return (
    <MotiView
      from={{ opacity: 0, translateY: 24 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{
        opacity: { type: "timing", duration: 220 },
        translateY: { type: "timing", duration: 220 },
      }}
      style={{
        position: "absolute",
        left: 16,
        right: 16,
        bottom: (insets?.bottom ?? 0) + 16,
      }}
    >
      <View className="flex-row items-center gap-x-3 p-3 rounded-base bg-card border border-error/30 shadow-sm shadow-shadowColor">
        <View className="w-10 h-10 rounded-full bg-error/15 items-center justify-center">
          <Icon name="wifi-off" color={error} size={20} />
        </View>
        <View className="flex-1">
          <Text className="text-base-lg font-bold text-text">
            {t("network.offlineTitle")}
          </Text>
          <Text className="text-sm text-secText mt-0.5">
            {t("network.offlineMessage")}
          </Text>
        </View>
        <Ripple
          onPress={() => NetInfo.refresh()}
          accessibilityLabel={t("network.retry")}
          className="px-3 py-1.5 rounded-full bg-primary/15 overflow-hidden"
        >
          <Text className="text-sm font-bold text-primary">
            {t("network.retry")}
          </Text>
        </Ripple>
        <Ripple
          onPress={dismissBanner}
          accessibilityLabel={t("network.dismiss")}
          className="p-1 overflow-hidden"
        >
          <Icon name="close" color={error} size={16} />
        </Ripple>
      </View>
    </MotiView>
  );
}
