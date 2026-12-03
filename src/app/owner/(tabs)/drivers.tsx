import { useRouter } from "expo-router";
import { View } from "react-native";

import { OwnerDriversList } from "@/components/screensSections/OwnerDriversSections/OwnerDriversList";
import { OwnerDriversSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { Field } from "@/components/ui/Field";
import { FilterChips } from "@/components/ui/FilterChips";
import { Screen } from "@/components/ui/Screen";
import { useOwnerDriversBoard } from "@/hooks/useOwnerDriversBoard";

export default function OwnerDriversScreen() {
  const router = useRouter();
  const board = useOwnerDriversBoard();
  const { t } = board;

  const header = (
    <AppHeader
      title={t("owner.driversTitle")}
      subtitle={t("owner.driversSubtitle")}
      showBack={false}
    />
  );

  if (board.driversQuery.isLoading) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <OwnerDriversSkeleton />
      </Screen>
    );
  }

  return (
    <Screen
      contentClassName="pb-8"
      header={header}
      floatingFooter
      refreshing={board.driversQuery.isRefetching}
      onRefresh={() => board.driversQuery.refetch()}
      footer={
        <View className="items-end px-4 py-3">
          <AppButton
            label={t("owner.addDriverCta")}
            onPress={() => router.push("/owner/add-driver")}
            pill
            icon="add"
            iconPosition="left"
          />
        </View>
      }
    >
      <View className="px-4">
        <Field
          className="mt-3"
          placeholder={t("owner.searchDriver")}
          value={board.search}
          onChangeText={board.setSearch}
          icon="search"
        />

        <View className="mt-3">
          <FilterChips
            options={board.filters}
            value={board.filter}
            onChange={board.setFilter}
          />
        </View>

        <OwnerDriversList board={board} />
      </View>
    </Screen>
  );
}
