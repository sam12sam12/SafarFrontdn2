import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { formatNumber } from "@/lib/format";
import { colors } from "@/utils/theme";

type Props = {
  pendingCount: number;
  pendingAmount: number;
  cashDue: number;
  needsDriverCount: number;
};

function AttentionRow({
  icon,
  label,
  value,
  onPress,
  tone,
}: {
  icon: "inbox" | "person-search" | "payments";
  label: string;
  value: string;
  onPress: () => void;
  tone?: "warning" | "primary";
}) {
  return (
    <Ripple
      onPress={onPress}
      accessibilityLabel={label}
      className="flex-row items-center gap-3 border-t border-secBorder py-2.5 first:border-t-0"
    >
      <View className="w-9 h-9 rounded-full bg-elevated border border-secBorder items-center justify-center">
        <Icon name={icon} size={17} color={tone === "warning" ? colors.warning : colors.primary} />
      </View>
      <Text className="flex-1 text-base-lg font-semibold text-text">{label}</Text>
      <Text
        className={
          tone === "warning" ? "text-sm font-bold text-warning" : "text-sm font-bold text-text"
        }
      >
        {value}
      </Text>
      <Icon name="chevron-right" size={17} color={colors.muted} />
    </Ripple>
  );
}

/** The three things that should pull an owner out of the board: requests
 * waiting on a decision, departures without a driver, and money still due. */
export function OwnerAttentionCard({ pendingCount, pendingAmount, cashDue, needsDriverCount }: Props) {
  const { t } = useTranslation();
  const router = useRouter();

  if (pendingCount === 0 && needsDriverCount === 0 && cashDue === 0) return null;

  return (
    <Card className="mb-3 p-0 overflow-hidden">
      <View className="px-4 pt-3 pb-1">
        <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
          {t("owner.needsAttention")}
        </Text>
      </View>
      {pendingCount > 0 ? (
        <View className="px-4">
          <AttentionRow
            icon="inbox"
            label={t("owner.pendingRequests")}
            value={`${pendingCount} · ${formatNumber(pendingAmount)} AFN`}
            tone="warning"
            onPress={() => router.navigate("/owner/bookings")}
          />
        </View>
      ) : null}
      {needsDriverCount > 0 ? (
        <View className="px-4">
          <AttentionRow
            icon="person-search"
            label={t("owner.needsDriverTrips")}
            value={String(needsDriverCount)}
            tone="warning"
            onPress={() => router.navigate({ pathname: "/owner", params: { status: "needs-driver" } })}
          />
        </View>
      ) : null}
      {cashDue > 0 ? (
        <View className="px-4">
          <AttentionRow
            icon="payments"
            label={t("owner.cashToCollect")}
            value={`${formatNumber(cashDue)} AFN`}
            onPress={() => router.navigate("/owner/bookings")}
          />
        </View>
      ) : null}
    </Card>
  );
}
