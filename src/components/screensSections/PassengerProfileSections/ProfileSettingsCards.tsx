import { Card } from "@/components/ui/Card";
import type { PassengerProfileScreen } from "@/hooks/usePassengerProfile";
import { shareMessage } from "@/lib/actions";
import { Divider, SectionLabel, SettingsRow } from "./SettingsRow";

export function ProfileGeneralCard({ screen }: { screen: PassengerProfileScreen }) {
  const { t, router, passengersCount, paymentLabel, themeLabel, languageLabel } = screen;

  return (
    <>
      <SectionLabel label={t("profile.general")} />
      <Card className="py-0 px-4">
        <SettingsRow
          icon="contrast"
          tone="blue"
          title={t("profile.appearance")}
          subtitle={t("profile.appearanceSub")}
          value={themeLabel}
          onPress={() => screen.setThemePicker(true)}
        />
        <Divider />
        <SettingsRow
          icon="translate"
          tone="blue"
          title={t("profile.language")}
          subtitle={t("profile.languageSub")}
          value={languageLabel}
          onPress={() => screen.setLanguagePicker(true)}
        />
        {/* Saved passengers and the saved card belong to an account, so a
            guest must not be shown the demo account's rows. */}
        {screen.isSignedIn ? (
          <>
            <Divider />
            <SettingsRow
              icon="group"
              tone="blue"
              title={t("savedPassengers.title")}
              subtitle={t("savedPassengers.subtitle")}
              value={String(passengersCount)}
              onPress={() => router.push("/passenger/passengers")}
            />
            <Divider />
            <SettingsRow
              icon="credit-card"
              tone="slate"
              title={t("paymentMethods.title")}
              subtitle={t("paymentMethods.note")}
              value={paymentLabel}
              onPress={() => router.push("/passenger/payment-methods")}
            />
          </>
        ) : null}
      </Card>
    </>
  );
}

export function ProfileInfoCard({ screen }: { screen: PassengerProfileScreen }) {
  const { t, router } = screen;

  return (
    <>
      <SectionLabel label={t("profile.info")} />
      <Card className="py-0 px-4">
        <SettingsRow
          icon="directions-car"
          tone="slate"
          title={t("profile.aboutFleet")}
          subtitle={t("profile.aboutFleetSub")}
          onPress={() => router.push("/passenger/about")}
        />
        <Divider />
        <SettingsRow
          icon="gavel"
          tone="slate"
          title={t("policies.title")}
          subtitle={t("policies.subtitle")}
          onPress={() => router.push("/passenger/policies")}
        />
        <Divider />
        <SettingsRow
          icon="share"
          tone="amber"
          title={t("profile.shareFriends")}
          subtitle={t("profile.shareFriendsSub")}
          onPress={() =>
            shareMessage({
              title: t("profile.shareFriends"),
              message: t("profile.inviteMessage"),
              copiedTitle: t("profile.inviteCopied"),
              copiedBody: t("profile.inviteCopiedSub"),
              failedTitle: t("profile.shareFailed"),
              failedBody: t("profile.shareFailedSub"),
            })
          }
        />
      </Card>
    </>
  );
}

export function ProfilePortalCard({ screen }: { screen: PassengerProfileScreen }) {
  const { t, goDriver, goOwner, canSwitchPortals } = screen;

  // A passenger or driver account lives in its own app; only the agency
  // owner and admins are allowed to move between portals.
  if (!canSwitchPortals) return null;

  return (
    <>
      <SectionLabel label={t("profile.portal")} />
      <Card className="py-0 px-4">
        <SettingsRow
          icon="swap-horiz"
          tone="blue"
          title={t("profile.driverPortal")}
          subtitle={t("profile.driverPortalSub")}
          onPress={goDriver}
        />
        <Divider />
        <SettingsRow
          icon="storefront"
          tone="slate"
          title={t("profile.agencyPortal")}
          subtitle={t("profile.agencyPortalSub")}
          onPress={goOwner}
        />
      </Card>
    </>
  );
}
