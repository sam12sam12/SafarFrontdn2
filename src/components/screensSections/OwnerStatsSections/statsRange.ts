import type { StatsRange } from "@/lib/queries/statsQueries";

export const STATS_RANGES: StatsRange[] = ["week", "month", "year"];

export const STATS_RANGE_LABEL: Record<StatsRange, string> = {
  week: "owner.rangeWeek",
  month: "owner.rangeMonth",
  year: "owner.rangeYear",
};
