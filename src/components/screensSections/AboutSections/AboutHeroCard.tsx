import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

export function AboutHeroCard() {
  const { t } = useTranslation();

  return (
    <Card className="rounded-xl bg-primarySoft border-primaryBorder p-5">
      <Text className="text-3xl font-bold text-text leading-9">{t("about.heroTitle")}</Text>
      <Text className="text-base-lg text-secText leading-6 mt-3">{t("about.heroBody")}</Text>
      <View className="flex-row items-center justify-between mt-4">
        <View>
          <Text className="text-base-lg font-bold text-text">{t("common.kandahar")}</Text>
          <Text className="text-sm text-secText">Aino Mina Sarai</Text>
        </View>
        <Icon name="directions-car" size={22} color={colors.primary} />
        <View className="items-end">
          <Text className="text-base-lg font-bold text-text">{t("common.kabul")}</Text>
          <Text className="text-sm text-secText">Company Sarai</Text>
        </View>
      </View>
    </Card>
  );
}

export function AboutValuesCards() {
  const { t } = useTranslation();

  const VALUES: { icon: IconName; title: string; body: string }[] = [
    { icon: "satellite-alt", title: t("about.value1Title"), body: t("about.value1Body") },
    { icon: "speed", title: t("about.value2Title"), body: t("about.value2Body") },
    { icon: "ac-unit", title: t("about.value3Title"), body: t("about.value3Body") },
    { icon: "restaurant", title: t("about.value4Title"), body: t("about.value4Body") },
  ];

  return (
    <>
      <View className="flex-row gap-2.5">
        {VALUES.slice(0, 2).map((value) => (
          <ValueCard key={value.title} {...value} />
        ))}
      </View>
      <View className="flex-row gap-2.5">
        {VALUES.slice(2).map((value) => (
          <ValueCard key={value.title} {...value} />
        ))}
      </View>
    </>
  );
}

function ValueCard({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <Card className="flex-1 p-3.5">
      <View className="w-8 h-8 rounded-full bg-primarySoft items-center justify-center">
        <Icon name={icon} size={16} color={colors.primary} />
      </View>
      <Text className="text-base-lg font-bold text-text mt-2.5">{title}</Text>
      <Text className="text-sm text-secText mt-1 leading-5">{body}</Text>
    </Card>
  );
}
