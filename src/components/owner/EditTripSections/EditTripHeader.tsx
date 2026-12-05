import { Text, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { useEditTrip } from "@/hooks/useEditTrip";
import { colors } from "@/utils/theme";

/** Back/close arrow plus the trip code, shared by every step. */
export function EditTripHeader({
  edit,
  onExit,
}: {
  edit: ReturnType<typeof useEditTrip>;
  /** Leaving step 1 entirely — guarded when the form is dirty. */
  onExit?: () => void;
}) {
  const { t, trip, step, goBack } = edit;
  const close = step === 1 && onExit ? onExit : goBack;

  return (
    <View className="flex-row items-center gap-3 px-4 pt-3 pb-1">
      <Ripple
        onPress={close}
        accessibilityLabel={step === 1 ? t("common.close") : t("owner.backStep")}
        className="w-10 h-10 rounded-full bg-card border border-border items-center justify-center"
      >
        <Icon name={step === 1 ? "close" : "arrow-back"} size={19} color={colors.text} />
      </Ripple>
      <View className="flex-1">
        <Text className="text-xl font-bold text-text">{t("owner.editTripTitle")}</Text>
        <Text className="text-sm text-secText mt-0.5">
          {trip ? `${t("owner.tripHeader", { code: trip.code })} · ` : ""}
          {t("owner.editTripSubtitle")}
        </Text>
      </View>
    </View>
  );
}
