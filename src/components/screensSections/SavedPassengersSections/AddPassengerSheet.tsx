import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Field } from "@/components/ui/Field";
import { Ripple } from "@/components/ui/Ripple";
import { RELATIONS, type SavedPassengersScreen } from "@/hooks/useSavedPassengers";
import { cn } from "@/utils/cn";

export function AddPassengerSheet({ screen }: { screen: SavedPassengersScreen }) {
  const { t, addOpen, setAddOpen, name, setName, phone, setPhone, relation, setRelation } = screen;

  return (
    <BottomSheet visible={addOpen} onClose={() => setAddOpen(false)} title={t("savedPassengers.add")}>
      <Field
        label={t("savedPassengers.name")}
        icon="badge"
        value={name}
        onChangeText={setName}
        placeholder={t("payment.namePlaceholder")}
      />
      <Field
        className="mt-3"
        label={t("savedPassengers.phone")}
        icon="phone"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
        placeholder={t("payment.phonePlaceholder")}
      />

      <Text className="text-base-lg font-semibold text-text mt-4 mb-2">
        {t("savedPassengers.relation")}
      </Text>
      <View className="flex-row gap-2">
        {RELATIONS.map((value) => {
          const active = relation === value;
          return (
            <Ripple
              key={value}
              onPress={() => setRelation(value)}
              accessibilityLabel={t(`savedPassengers.${value}`)}
              accessibilityState={{ selected: active }}
              className={cn(
                "flex-1 items-center rounded-full border px-3 py-2",
                active ? "border-primarySolid bg-primarySoft" : "border-border bg-card",
              )}
            >
              <Text
                className={cn("text-sm font-semibold", active ? "text-primary" : "text-secText")}
              >
                {t(`savedPassengers.${value}`)}
              </Text>
            </Ripple>
          );
        })}
      </View>

      <AppButton
        className="mt-5"
        label={t("savedPassengers.add")}
        icon="check"
        loading={screen.isAdding}
        onPress={screen.save}
      />
    </BottomSheet>
  );
}
