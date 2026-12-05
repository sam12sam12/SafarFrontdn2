import { View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import {
  AddDriverFieldsCard,
  AddDriverPhotoCard,
  AddDriverStationCard,
} from "@/components/screensSections/OwnerAddDriverSections/AddDriverCards";
import { AddDriverHeader } from "@/components/screensSections/OwnerAddDriverSections/AddDriverHeader";
import { AppButton } from "@/components/ui/AppButton";
import { Screen } from "@/components/ui/Screen";
import { useAddDriver } from "@/hooks/useAddDriver";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";

export default function AddDriverScreen() {
  const screen = useAddDriver();
  const { t } = screen;
  const guard = useUnsavedChangesGuard(screen.hasChanges);

  return (
    <Screen
      scroll={false}
      footer={
        <View className="flex-row gap-2.5 px-4 py-3 bg-mainBack border-t border-border">
          <AppButton
            label={t("owner.cancel")}
            variant="secondary"
            className="flex-1"
            onPress={guard.guardBack}
          />
          <AppButton
            label={t("owner.addDriverSubmit")}
            className="flex-[1.5]"
            loading={screen.isPending}
            onPress={screen.submit}
          />
        </View>
      }
    >
      <AddDriverHeader screen={screen} onBack={guard.guardBack} />

      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
        contentContainerClassName="px-4 pb-8 gap-3"
      >
        <AddDriverPhotoCard screen={screen} />
        <AddDriverFieldsCard screen={screen} />
        <AddDriverStationCard screen={screen} />
      </KeyboardAwareScrollView>
      {guard.DiscardGuardModal}
    </Screen>
  );
}
