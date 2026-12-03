import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { SavedPassenger } from "@/lib/api/types";
import { initialsOf } from "@/lib/format";
import { colors } from "@/utils/theme";

export function SavedPassengerCard({
  passenger,
  onRemove,
}: {
  passenger: SavedPassenger;
  onRemove: () => void;
}) {
  const { t } = useTranslation();

  return (
    <Card className="flex-row items-center gap-3 p-3.5">
      <Avatar initials={initialsOf(passenger.name)} size="md" />
      <View className="flex-1">
        <Text className="text-base-lg font-bold text-text" numberOfLines={1}>
          {passenger.name}
        </Text>
        <View className="flex-row items-center gap-2 mt-0.5">
          <Text className="text-sm text-secText">{passenger.phone || "—"}</Text>
          <View className="w-1 h-1 rounded-full bg-muted" />
          <Text className="text-sm text-secText">
            {t(`savedPassengers.${passenger.relation}`)}
          </Text>
        </View>
      </View>
      <Ripple
        onPress={onRemove}
        accessibilityLabel={t("savedPassengers.remove")}
        className="w-9 h-9 rounded-full bg-errorSoft items-center justify-center"
      >
        <Icon name="person-remove" size={17} color={colors.error} />
      </Ripple>
    </Card>
  );
}
