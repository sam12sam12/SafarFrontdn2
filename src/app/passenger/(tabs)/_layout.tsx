import { NativeTabs } from "expo-router/native-tabs";
import { useTranslation } from "react-i18next";
import { useCSSVariable } from "uniwind";

/** The passenger app on the platform tab bar. The web build keeps the designed
 * bar in `_layout.web.tsx`, since there is no system tab bar on the web. */
export default function PassengerTabsLayout() {
  const { t } = useTranslation();
  const [primary, card, mainBack, secondaryText, onPrimary, primaryBorder] =
    useCSSVariable([
      "--color-primary",
      "--color-card",
      "--color-mainBack",
      "--color-secText",
      "--color-onPrimary",
      "--color-primaryBorder",
    ]) as string[];

  const contentStyle = { backgroundColor: mainBack };

  return (
    <NativeTabs
      backgroundColor={card}
      tintColor={primary}
      iconColor={{ default: secondaryText, selected: primary }}
      badgeBackgroundColor={primary}
      badgeTextColor={onPrimary}
      labelStyle={{
        default: { fontSize: 11, fontWeight: "600", color: secondaryText },
        selected: { fontSize: 11, fontWeight: "600", color: primary },
      }}
      // Material's default selected pill is the theme's purple secondary
      // container, and the prop that recolours it is not honoured on every
      // platform build — so the pill is off and the selected tab is marked by
      // the brand-tinted icon and label instead.
      disableIndicator
      rippleColor={primaryBorder}
      disableTransparentOnScrollEdge
    >
      <NativeTabs.Trigger name="index" contentStyle={contentStyle}>
        <NativeTabs.Trigger.Icon
          sf={{ default: "house", selected: "house.fill" }}
          md={{ default: "home", selected: "home_filled" }}
        />
        <NativeTabs.Trigger.Label>{t("tabs.home")}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="bookings" contentStyle={contentStyle}>
        <NativeTabs.Trigger.Icon
          sf={{ default: "ticket", selected: "ticket.fill" }}
          md="confirmation_number"
        />
        <NativeTabs.Trigger.Label>{t("tabs.bookings")}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="support" contentStyle={contentStyle}>
        <NativeTabs.Trigger.Icon sf="headphones" md="support_agent" />
        <NativeTabs.Trigger.Label>{t("tabs.support")}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile" contentStyle={contentStyle}>
        <NativeTabs.Trigger.Icon
          sf={{ default: "person.crop.circle", selected: "person.crop.circle.fill" }}
          md="person"
        />
        <NativeTabs.Trigger.Label>{t("tabs.profile")}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
