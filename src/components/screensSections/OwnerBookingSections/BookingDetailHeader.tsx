import { useTranslation } from "react-i18next";

import { AppHeader } from "@/components/ui/AppHeader";
import { Badge } from "@/components/ui/Badge";
import type { useOwnerBookingDetail } from "@/hooks/useOwnerBookingDetail";

/** Booking code, when it was created, and its status. */
export function BookingDetailHeader({
  detail,
}: {
  detail: ReturnType<typeof useOwnerBookingDetail>;
}) {
  const { t } = useTranslation();
  const { booking, createdLabel } = detail;
  if (!booking) return null;

  const status = booking.status;
  return (
    <AppHeader
      title={t("owner.bookingHeader", { code: booking.code })}
      subtitle={createdLabel}
      right={
        <Badge
          label={
            status === "new"
              ? t("owner.newTag")
              : status === "confirmed"
                ? t("owner.tabConfirmed")
                : status === "rejected"
                  ? t("owner.statusRejected")
                  : t("owner.tabCancelled")
          }
          tone={
            status === "new"
              ? "amber"
              : status === "confirmed"
                ? "green"
                : status === "rejected"
                  ? "red"
                  : "red"
          }
          compact
        />
      }
    />
  );
}
