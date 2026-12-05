import { View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import type { SupportMessageStatus as Status } from "@/lib/support/messageStatus";
import { colors } from "@/utils/theme";

type Props = {
  status: Status;
  /** Own bubbles sit on the brand fill, so the glyphs switch to the on-primary
   * palette instead of the muted grey used on cards. */
  onBrand?: boolean;
};

const ICONS: Record<Status, "schedule" | "check" | "done-all" | "error-outline"> = {
  pending: "schedule",
  sent: "check",
  delivered: "done-all",
  seen: "done-all",
  failed: "error-outline",
};

/** WhatsApp-style receipt ticks: clock = queued, one check = sent, double =
 * delivered, light double = seen, red = failed. The values themselves come
 * from `deriveSupportMessageStatus`, never from the bubble. */
export function SupportMessageStatusIcon({ status, onBrand }: Props) {
  const color =
    status === "failed"
      ? colors.error
      : status === "seen" && onBrand
        ? colors.primarySoft
        : onBrand
          ? colors.onPrimary
          : status === "seen"
            ? colors.primary
            : colors.secText;

  return (
    <View className="ml-1">
      <Icon name={ICONS[status]} size={13} color={color} />
    </View>
  );
}
