import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { showToast } from "@/components/ui/Toast";
import { colors } from "@/utils/theme";

const AGENCIES = [
  { city: "Kandahar", area: "Eidgah Highway Expressway Hub, Terminal 4, Shikarpur Gate" },
  { city: "Kabul", area: "Eidgah Highway Expressway Hub, Terminal 4, Shikarpur Gate" },
];

export function AboutAgencyCard() {
  const { t } = useTranslation();

  return (
    <Card className="bg-primary border-primary rounded-xl p-4">
      <Text className="text-2xs font-bold uppercase tracking-[1.4px] text-onPrimary/70">
        {t("about.officialTerminals")}
      </Text>
      <Text className="text-xl font-bold text-onPrimary mt-1 mb-3">
        {t("about.agencyLocations")}
      </Text>

      {AGENCIES.map((agency) => (
        <View
          key={agency.city}
          className="rounded-base bg-card/12 border border-card/20 p-3.5 mb-2.5"
        >
          <View className="flex-row items-center gap-2">
            <Icon name="hub" size={18} color={colors.onPrimary} />
            <Text className="text-base-lg font-bold text-onPrimary">
              {t(`common.${agency.city.toLowerCase()}`)} {t("about.agency")}
            </Text>
          </View>
          <Text className="text-sm text-onPrimary/70 mt-1 leading-5">{agency.area}</Text>
          <View className="flex-row items-center gap-3 mt-2">
            <View className="flex-row items-center gap-1">
              <Icon name="schedule" size={12} color="#FFFFFF99" />
              <Text className="text-sm text-onPrimary/80">{t("about.hoursDaily")}</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <Icon name="phone" size={12} color="#FFFFFF99" />
              <Text className="text-sm text-onPrimary/80">+93 (0) 700 89 2200</Text>
            </View>
          </View>
          <View className="flex-row items-center justify-between mt-2.5">
            <View className="flex-1">
              <Text className="text-sm text-onPrimary/70">{t("about.vipParking")}</Text>
              <Text className="text-sm text-onPrimary/70">{t("about.bootTagging")}</Text>
            </View>
            <AppButton
              label={t("about.onMap")}
              onPress={() =>
                showToast("info", t("about.mapToast"), t("about.mapToastSub", {
                  city: t(`common.${agency.city.toLowerCase()}`),
                }))
              }
              variant="white"
              size="xs"
              pill
              icon="map"
              iconPosition="left"
            />
          </View>
        </View>
      ))}

      <AppButton
        label={t("about.hotline")}
        onPress={() => showToast("success", t("about.hotlineToast"), t("about.hotlineToastSub"))}
        variant="white"
        size="sm"
        pill
        icon="phone"
        iconPosition="left"
        className="mt-1"
      />
    </Card>
  );
}
