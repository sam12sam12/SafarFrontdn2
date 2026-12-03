import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

export function ConfirmedTipsCard({
  gate,
  boardingCutoff,
}: {
  gate: string;
  boardingCutoff: string;
}) {
  const { t } = useTranslation();

  return (
    <Card>
      <Text className="text-base-lg font-bold text-text">{t("confirmed.beforeYouTravel")}</Text>

      <View className="gap-3 mt-3">
        <TipRow
          icon="schedule"
          title={t("confirmed.arriveEarly")}
          detail={t("confirmed.arriveEarlySub", { gate, time: boardingCutoff })}
        />
        <TipRow
          icon="badge"
          title={t("confirmed.carryId")}
          detail={t("confirmed.carryIdSub")}
        />
        <TipRow
          icon="event-available"
          title={t("bookings.freeCancellation")}
          detail={t("bookings.freeCancellationSub")}
        />
      </View>
    </Card>
  );
}

function TipRow({ icon, title, detail }: { icon: IconName; title: string; detail: string }) {
  return (
    <View className="flex-row items-start gap-3">
      <View className="w-9 h-9 rounded-full bg-primarySoft items-center justify-center">
        <Icon name={icon} size={18} color={colors.primary} />
      </View>
      <View className="flex-1">
        <Text className="text-base font-semibold text-text">{title}</Text>
        <Text className="text-sm text-secText mt-0.5 leading-5">{detail}</Text>
      </View>
    </View>
  );
}
