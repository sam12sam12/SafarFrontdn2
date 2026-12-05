import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { colors } from "@/utils/theme";

export function DriverLoadError({
  title,
  body,
  onRetry,
}: {
  title: string;
  body: string;
  onRetry: () => void;
}) {
  const { t } = useTranslation();

  return (
    <View className="px-4 pt-4">
      <Card className="items-center py-8">
        <View className="w-11 h-11 rounded-full bg-error/10 items-center justify-center">
          <Icon name="cloud-off" size={22} color={colors.error} />
        </View>
        <Text className="text-base-lg font-bold text-text mt-3 text-center">{title}</Text>
        <Text className="text-sm text-muted text-center mt-1">{body}</Text>
        <AppButton
          label={t("driver.errors.retry")}
          variant="secondary"
          size="sm"
          icon="refresh"
          iconPosition="left"
          className="mt-4 px-6"
          onPress={onRetry}
        />
      </Card>
    </View>
  );
}
