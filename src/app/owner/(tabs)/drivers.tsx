import { useRouter } from "expo-router";
import { View } from "react-native";

import { DriverRow } from "@/components/owner/DriverRow";
import { OwnerSettingsButton } from "@/components/owner/OwnerSettingsButton";
import { OwnerDriversSkeleton } from "@/components/skeletons/OwnerSkeletons";
import { AppButton } from "@/components/ui/AppButton";
import { AppHeader } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { FilterChips } from "@/components/ui/FilterChips";
import { Screen } from "@/components/ui/Screen";
import { ScreenList } from "@/components/ui/ScreenList";
import { useOwnerDriversBoard } from "@/hooks/useOwnerDriversBoard";
import type { Driver } from "@/lib/api/types";

export default function OwnerDriversScreen() {
  const router = useRouter();
  const board = useOwnerDriversBoard();
  const { t, visible, total, filtered, clearAll } = board;

  const header = (
    <View>
      <AppHeader
        title={t("owner.driversTitle")}
        subtitle={t("owner.driversSubtitle")}
        showBack={false}
        right={<OwnerSettingsButton />}
      />
      <View className="px-4 pt-1">
        <Field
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
      </View>
    </View>
  );

  if (board.driversQuery.isError) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <EmptyState
          icon="cloud-off"
          title={t("common.loadFailedTitle")}
          description={t("common.loadFailedBody")}
          actionLabel={t("common.retry")}
          onAction={() => board.driversQuery.refetch()}
        />
      </Screen>
    );
  }

  if (board.driversQuery.isLoading) {
    return (
      <Screen contentClassName="pb-8" header={header}>
        <OwnerDriversSkeleton />
      </Screen>
    );
  }

  return (
    <ScreenList<Driver>
      scrollKey={JSON.stringify({ filter: board.filter, search: board.search })}
      header={header}
      floatingFooter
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
      data={visible}
      keyExtractor={(driver) => driver.id}
      itemGap={12}
      contentContainerClassName="px-4 pb-28 pt-3"
      empty={
        <EmptyState
          icon="person-search"
          title={total === 0 ? t("owner.noDriversTitle") : t("owner.noDriversFound")}
          description={total === 0 ? t("owner.noDriversBody") : t("owner.noDriversFoundBody")}
          actionLabel={filtered ? t("common.clearAll") : undefined}
          onAction={filtered ? clearAll : undefined}
          position="top"
        />
      }
      renderItem={({ item }) => (
        <DriverRow
          driver={item}
          onPress={() => router.push({ pathname: "/owner/driver/[id]", params: { id: item.id } })}
        />
      )}
      refreshing={board.driversQuery.isRefetching}
      onRefresh={() => board.driversQuery.refetch()}
    />
  );
}
