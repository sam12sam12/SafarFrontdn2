import { useState } from "react";

import { useDriverStatsQuery, type StatsRange } from "@/lib/queries/statsQueries";

export function useDriverStats() {
  const [range, setRange] = useState<StatsRange>("month");
  const statsQuery = useDriverStatsQuery(range);

  return { range, setRange, statsQuery, stats: statsQuery.data };
}
