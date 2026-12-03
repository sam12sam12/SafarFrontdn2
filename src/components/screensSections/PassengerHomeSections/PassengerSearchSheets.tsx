import { useTranslation } from "react-i18next";

import { SeatsPicker } from "@/components/passenger/SeatsPicker";
import { SelectMenuSheet, type SelectOption } from "@/components/ui/SelectMenuSheet";
import { WhenFilterSheet } from "@/components/ui/WhenFilterSheet";
import {
  type RouteFilter,
  type ServiceFilter,
  type SortValue,
  type PassengerSearch,
} from "@/hooks/usePassengerSearch";

/** The five pickers behind the chips. */
export function PassengerSearchSheets({ search }: { search: PassengerSearch }) {
  const { t } = useTranslation();
  const { filters, sheets } = search;

  const routeOptions: SelectOption<RouteFilter>[] = [
    { value: "all", label: t("home.allDirections"), icon: "swap-horiz" },
    {
      value: "to-kabul",
      label: `${t("common.kandahar")} → ${t("common.kabul")}`,
      icon: "arrow-forward",
    },
    {
      value: "to-kandahar",
      label: `${t("common.kabul")} → ${t("common.kandahar")}`,
      icon: "arrow-forward",
    },
  ];

  const serviceOptions: SelectOption<ServiceFilter>[] = [
    { value: "all", label: t("home.allServices"), icon: "filter-list" },
    { value: "shared", label: t("home.shared"), icon: "groups" },
    { value: "vip", label: "VIP", icon: "star" },
  ];

  const sortOptions: SelectOption<SortValue>[] = [
    { value: "earliest", label: t("search.earliest"), icon: "bolt" },
    { value: "price", label: t("search.lowestPrice"), icon: "payments" },
  ];

  return (
    <>
      <SelectMenuSheet
        visible={sheets.routeSheet}
        onClose={() => sheets.setRouteSheet(false)}
        title={t("home.routeTitle")}
        options={routeOptions}
        value={filters.route}
        onSelect={filters.setRoute}
        clearTo="all"
      />
      <SelectMenuSheet
        visible={sheets.serviceSheet}
        onClose={() => sheets.setServiceSheet(false)}
        title={t("home.serviceTitle")}
        options={serviceOptions}
        value={filters.service}
        onSelect={filters.setService}
        clearTo="all"
      />
      <SeatsPicker
        visible={sheets.seatsSheet}
        onClose={() => sheets.setSeatsSheet(false)}
        value={filters.seats}
        onChange={filters.setSeats}
      />
      <WhenFilterSheet
        visible={sheets.whenSheet}
        onClose={() => sheets.setWhenSheet(false)}
        value={filters.when}
        onApply={filters.setWhen}
      />
      <SelectMenuSheet
        visible={sheets.sortSheet}
        onClose={() => sheets.setSortSheet(false)}
        title={t("home.sortTitle")}
        options={sortOptions}
        value={filters.sort}
        onSelect={filters.setSort}
        clearTo="earliest"
      />
    </>
  );
}
