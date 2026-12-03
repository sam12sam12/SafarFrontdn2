import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useDriversQuery } from "@/lib/queries/driversQueries";

/** The roster: status chips with live counts, plus a name/plate search. */
export function useOwnerDriversBoard() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const driversQuery = useDriversQuery();
  const drivers = driversQuery.data;

  const counts = useMemo(() => {
    const all = drivers ?? [];
    return {
      all: all.length,
      onRoad: all.filter((driver) => driver.status === "on-road").length,
      tripToday: all.filter((driver) => driver.status === "trip-today").length,
      free: all.filter((driver) => driver.status === "free").length,
      rest: all.filter((driver) => driver.status === "rest").length,
      cars: new Set(all.map((driver) => driver.plate).filter((plate) => plate !== "—")).size,
    };
  }, [drivers]);

  const filters = [
    { label: `${t("owner.filterAll")} · ${counts.all}`, value: "all" },
    { label: `${t("owner.countOnRoad")} · ${counts.onRoad}`, value: "on-road" },
    { label: `${t("owner.countTripToday")} · ${counts.tripToday}`, value: "trip-today" },
    { label: `${t("owner.countFree")} · ${counts.free}`, value: "free" },
    { label: `${t("owner.countRest")} · ${counts.rest}`, value: "rest" },
  ];

  const visible = useMemo(
    () =>
      (drivers ?? []).filter((driver) => {
        if (filter !== "all" && driver.status !== filter) return false;
        if (!search.trim()) return true;
        const needle = search.trim().toLowerCase();
        return (
          driver.name.toLowerCase().includes(needle) || driver.plate.toLowerCase().includes(needle)
        );
      }),
    [drivers, filter, search],
  );

  const filtered = filter !== "all" || search !== "";
  const clearAll = () => {
    setFilter("all");
    setSearch("");
  };

  return {
    t,
    driversQuery,
    filter,
    setFilter,
    search,
    setSearch,
    filters,
    visible,
    filtered,
    clearAll,
    total: (drivers ?? []).length,
  };
}
