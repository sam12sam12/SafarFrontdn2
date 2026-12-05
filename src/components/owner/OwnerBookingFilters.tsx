import { useState } from "react";
import { ScrollView } from "react-native";
import { useTranslation } from "react-i18next";

import type { IconName } from "@/components/ui/Icon";
import { ClearFiltersChip } from "@/components/ui/ClearFiltersChip";
import { FilterTriggerChip } from "@/components/ui/FilterTriggerChip";
import { SelectMenuSheet, type SelectOption } from "@/components/ui/SelectMenuSheet";
import type {
  BookingKindFilter,
  BookingStatusFilter,
} from "@/lib/bookingFilters";

type Spec<T extends string> = { value: T; labelKey: string; icon: IconName };

const STATUS_SPEC: Spec<BookingStatusFilter>[] = [
  { value: "all", labelKey: "owner.allStatuses", icon: "filter-list" },
  { value: "new", labelKey: "owner.tabNewShort", icon: "fiber-new" },
  { value: "confirmed", labelKey: "owner.tabConfirmed", icon: "check-circle" },
  { value: "rejected", labelKey: "owner.statusRejected", icon: "block" },
  { value: "cancelled", labelKey: "owner.tabCancelled", icon: "cancel" },
];

const KIND_SPEC: Spec<BookingKindFilter>[] = [
  { value: "all", labelKey: "owner.allKinds", icon: "filter-list" },
  { value: "shared", labelKey: "owner.bookingFilterShared", icon: "groups" },
  { value: "vip", labelKey: "owner.bookingFilterVip", icon: "star" },
];

type Counts = {
  all: number;
  new: number;
  confirmed: number;
  rejected: number;
  cancelled: number;
};

type Props = {
  status: BookingStatusFilter;
  kind: BookingKindFilter;
  counts: Counts;
  onStatusChange: (status: BookingStatusFilter) => void;
  onKindChange: (kind: BookingKindFilter) => void;
  onClear: () => void;
};

/**
 * The board's two menus — condition (new / confirmed / declined) and kind
 * (shared / VIP) — both defaulting to everything, with the reset chip
 * leading the row whenever one of them is narrowed.
 */
export function OwnerBookingFilters({
  status,
  kind,
  counts,
  onStatusChange,
  onKindChange,
  onClear,
}: Props) {
  const { t } = useTranslation();
  const [statusSheet, setStatusSheet] = useState(false);
  const [kindSheet, setKindSheet] = useState(false);

  const statusCounts: Record<BookingStatusFilter, number> = {
    all: counts.all,
    new: counts.new,
    confirmed: counts.confirmed,
    rejected: counts.rejected,
    cancelled: counts.cancelled,
  };

  const statusOptions: SelectOption<BookingStatusFilter>[] = STATUS_SPEC.map((item) => ({
    value: item.value,
    icon: item.icon,
    label: `${t(item.labelKey)} · ${statusCounts[item.value]}`,
  }));

  const kindOptions: SelectOption<BookingKindFilter>[] = KIND_SPEC.map((item) => ({
    value: item.value,
    icon: item.icon,
    label: t(item.labelKey),
  }));

  const labelFor = <T extends string>(spec: Spec<T>[], value: T) =>
    t(spec.find((item) => item.value === value)?.labelKey ?? spec[0].labelKey);

  const anyActive = status !== "all" || kind !== "all";

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 pr-4 items-center"
      >
        {anyActive ? <ClearFiltersChip onPress={onClear} /> : null}
        <FilterTriggerChip
          label={status === "all" ? t("owner.filterStatus") : labelFor(STATUS_SPEC, status)}
          active={status !== "all"}
          onPress={() => setStatusSheet(true)}
        />
        <FilterTriggerChip
          label={kind === "all" ? t("owner.filterKind") : labelFor(KIND_SPEC, kind)}
          active={kind !== "all"}
          onPress={() => setKindSheet(true)}
        />
      </ScrollView>

      <SelectMenuSheet
        visible={statusSheet}
        onClose={() => setStatusSheet(false)}
        title={t("owner.filterStatus")}
        options={statusOptions}
        value={status}
        onSelect={onStatusChange}
        clearTo="all"
      />

      <SelectMenuSheet
        visible={kindSheet}
        onClose={() => setKindSheet(false)}
        title={t("owner.filterKind")}
        options={kindOptions}
        value={kind}
        onSelect={onKindChange}
        clearTo="all"
      />
    </>
  );
}
