import { useState } from "react";
import { Modal, Pressable, Text, TextInput, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import type { useOwnerDriverProfile } from "@/hooks/useOwnerDriverProfile";
import { formatNumber } from "@/lib/format";
import { colors } from "@/utils/theme";

function Metric({ label, value, icon }: { label: string; value: string; icon?: boolean }) {
  return (
    <Card className="flex-1 p-3.5 gap-1">
      <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted">{label}</Text>
      <View className="flex-row items-baseline gap-1">
        <Text className="text-2xl font-bold text-text">{value}</Text>
        {icon ? <Icon name="star" size={14} color={colors.warning} /> : null}
      </View>
    </Card>
  );
}

function MoneyRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: "default" | "success" | "warning";
}) {
  return (
    <View className="flex-row items-center justify-between border-t border-secBorder py-2">
      <Text className="text-sm text-secText">{label}</Text>
      <Text
        className={
          tone === "success"
            ? "text-base-lg font-bold text-success"
            : tone === "warning"
              ? "text-base-lg font-bold text-warning"
              : "text-base-lg font-semibold text-text"
        }
      >
        {formatNumber(value)} AFN
      </Text>
    </View>
  );
}

/** This month's numbers, the real payout state, and the settlement sheet. */
export function OwnerDriverMonthCard({
  profile,
}: {
  profile: ReturnType<typeof useOwnerDriverProfile>;
}) {
  const { t, driver, stats, statsQuery, month, perTrip, lastPayout, paidThisMonth } = profile;
  const [note, setNote] = useState("");
  if (!driver) return null;

  const balance = stats?.balance ?? 0;
  const disabled = paidThisMonth || balance <= 0 || profile.isSettling;

  return (
    <>
      <Text className="text-2xs font-bold uppercase tracking-[1.4px] text-muted mt-1">
        {t("owner.monthSoFar", { month: month || t("owner.thisMonth") })}
      </Text>
      <View className="flex-row gap-2.5">
        <Metric label={t("owner.statTrips")} value={String(stats?.trips ?? driver.tripsThisMonth)} />
        <Metric label={t("owner.ratingLabel")} value={driver.rating.toFixed(1)} icon />
      </View>
      <View className="flex-row gap-2.5">
        <Metric
          label={t("driver.metricCompletion")}
          value={statsQuery.isError ? "—" : `${stats?.completionPct ?? 0}%`}
        />
        <Metric label={t("owner.passengers")} value={String(stats?.passengers ?? 0)} />
      </View>

      <Card className="gap-2.5">
        <View className="flex-row items-center justify-between">
          <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
            {t("owner.payMonth", { month: month || t("owner.thisMonth") })}
          </Text>
          <Text className="text-sm text-secText">
            {t("owner.perTrip", { amount: formatNumber(perTrip) })}
          </Text>
        </View>

        {statsQuery.isError ? (
          <View className="rounded-base bg-errorSoft px-3 py-2.5">
            <Text className="text-sm font-semibold text-error">
              {t("owner.driverStatsUnavailable")}
            </Text>
            <Text className="text-2xs text-secText mt-0.5">
              {t("owner.driverStatsUnavailableBody")}
            </Text>
          </View>
        ) : (
          <>
            <View className="flex-row items-baseline gap-1.5">
              <Text className="text-4xl font-bold text-text">{formatNumber(balance)}</Text>
              <Text className="text-base-lg font-semibold text-secText">{t("common.afn")}</Text>
              <Text className="text-sm text-muted">{t("owner.balanceDue")}</Text>
            </View>
            <MoneyRow label={t("owner.earnedShare")} value={stats?.earned ?? 0} />
            <MoneyRow label={t("owner.collected")} value={stats?.collected ?? 0} tone="success" />
            <MoneyRow label={t("owner.paidOut")} value={stats?.paid ?? 0} />
            <MoneyRow label={t("owner.balanceDue")} value={balance} tone="warning" />
          </>
        )}

        <AppButton
          label={
            paidThisMonth
              ? t("owner.paidThisMonth")
              : t("owner.recordPayout", { month: month || t("owner.thisMonth") })
          }
          variant="dark"
          disabled={disabled}
          loading={profile.isSettling}
          onPress={() => profile.setPayoutOpen(true)}
        />
        {lastPayout ? (
          <Text className="text-2xs text-muted text-center">
            {t("owner.paidHistory", {
              month: lastPayout.label.replace(" earnings", ""),
              amount: formatNumber(lastPayout.amount),
              date: lastPayout.paidAt
                ? new Date(lastPayout.paidAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                  })
                : t("owner.pending"),
            })}
          </Text>
        ) : null}
        {profile.settlementError ? (
          <Text className="text-2xs text-error text-center">{t("owner.couldNotSettle")}</Text>
        ) : null}
      </Card>

      <Modal
        visible={profile.payoutOpen}
        transparent
        animationType="slide"
        onRequestClose={() => profile.setPayoutOpen(false)}
      >
        <Pressable
          accessibilityLabel={t("common.close")}
          onPress={() => profile.setPayoutOpen(false)}
          className="flex-1 bg-overlay justify-end"
        >
          <Pressable onPress={() => undefined} className="rounded-t-lg bg-card px-4 pt-3 pb-8">
            <View className="w-10 h-1 rounded-full bg-border self-center mb-4" />
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-bold text-text">{t("owner.recordPayoutTitle")}</Text>
              <Badge label={t("owner.cashAtAgency")} tone="slate" compact />
            </View>
            <Text className="text-sm text-secText mt-1">
              {t("owner.recordPayoutBody", { name: driver.name })}
            </Text>
            <View className="mt-3 rounded-base bg-elevated border border-secBorder px-3 py-2.5">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-secText">{t("owner.balanceDue")}</Text>
                <Text className="text-xl font-bold text-text">{formatNumber(balance)} AFN</Text>
              </View>
              <Text className="text-2xs text-muted mt-1">{t("owner.payoutCalculated")}</Text>
            </View>
            <Text className="text-2xs font-bold uppercase tracking-[1px] text-muted mt-4 mb-1.5">
              {t("owner.noteOptional")}
            </Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder={t("owner.payoutNotePlaceholder")}
              placeholderTextColor={colors.muted}
              multiline
              className="min-h-16 rounded-base border border-border bg-elevated px-3 py-2.5 text-base text-text"
            />
            <View className="flex-row gap-2.5 mt-4">
              <AppButton
                label={t("common.cancel")}
                variant="secondary"
                className="flex-1"
                onPress={() => profile.setPayoutOpen(false)}
              />
              <AppButton
                label={t("owner.confirmPayout")}
                className="flex-[2]"
                loading={profile.isSettling}
                onPress={() => profile.recordPayout(note)}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
