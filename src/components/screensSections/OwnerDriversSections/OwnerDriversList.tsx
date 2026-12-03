import { useRouter } from "expo-router";

import { DriverRow } from "@/components/owner/DriverRow";
import { EmptyState } from "@/components/ui/EmptyState";
import LazyMountView from "@/components/ui/LazyMountView";
import type { useOwnerDriversBoard } from "@/hooks/useOwnerDriversBoard";

/** Every driver on the roster, filtered by the chips above. */
export function OwnerDriversList({ board }: { board: ReturnType<typeof useOwnerDriversBoard> }) {
  const router = useRouter();
  const { t, visible, total, filtered, clearAll } = board;

  return (
    <LazyMountView className="gap-3 mt-3 pb-2">
      {visible.length === 0 ? (
        <EmptyState
          icon="person-search"
          title={total === 0 ? t("owner.noDriversTitle") : t("owner.noDriversFound")}
          description={total === 0 ? t("owner.noDriversBody") : t("owner.noDriversFoundBody")}
          actionLabel={filtered ? t("common.clearAll") : undefined}
          onAction={filtered ? clearAll : undefined}
          position="top"
        />
      ) : null}

      {visible.map((driver) => (
        <DriverRow
          key={driver.id}
          driver={driver}
          onPress={() => router.push({ pathname: "/owner/driver/[id]", params: { id: driver.id } })}
        />
      ))}
    </LazyMountView>
  );
}
