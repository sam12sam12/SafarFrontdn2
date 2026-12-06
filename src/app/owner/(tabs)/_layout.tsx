import { usePathname } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";
import { useTranslation } from "react-i18next";
import { useCSSVariable } from "uniwind";

import { useBookingsQuery } from "@/lib/queries/bookingsQueries";
import { useSupportConversationsQuery } from "@/lib/queries/supportQueries";

/** The owner board on the platform tab bar: UITabBarController on iOS, Material
 * bottom navigation on Android. The web build has no system tab bar, so it
 * keeps the designed bar in `_layout.web.tsx`. */
export default function OwnerTabsLayout() {
  const { t } = useTranslation();
  const { data: bookings } = useBookingsQuery("owner");
  const newRequests = (bookings ?? []).filter((booking) => booking.status === "new").length;
  const pathname = usePathname();
  const { data: supportThreads } = useSupportConversationsQuery({
    live: pathname.startsWith("/owner/chats"),
  });
  const unreadMessages = (supportThreads ?? []).reduce(
    (total, thread) => total + (thread.unreadForOwner ?? 0),
    0,
  );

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
          sf={{ default: "car", selected: "car.fill" }}
          md={{ default: "directions_car", selected: "directions_car_filled" }}
        />
        <NativeTabs.Trigger.Label>{t("owner.nav.trips")}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="bookings" contentStyle={contentStyle}>
        <NativeTabs.Trigger.Icon
          sf={{ default: "ticket", selected: "ticket.fill" }}
          md="confirmation_number"
        />
        <NativeTabs.Trigger.Label>{t("owner.nav.bookings")}</NativeTabs.Trigger.Label>
        {newRequests > 0 ? (
          <NativeTabs.Trigger.Badge>
            {newRequests > 99 ? "99+" : String(newRequests)}
          </NativeTabs.Trigger.Badge>
        ) : null}
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="chats" contentStyle={contentStyle}>
        <NativeTabs.Trigger.Icon
          sf={{
            default: "bubble.left.and.bubble.right",
            selected: "bubble.left.and.bubble.right.fill",
          }}
          md="forum"
        />
        <NativeTabs.Trigger.Label>{t("owner.nav.chats")}</NativeTabs.Trigger.Label>
        {unreadMessages > 0 ? (
          <NativeTabs.Trigger.Badge>
            {unreadMessages > 99 ? "99+" : String(unreadMessages)}
          </NativeTabs.Trigger.Badge>
        ) : null}
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="drivers" contentStyle={contentStyle}>
        <NativeTabs.Trigger.Icon
          sf={{ default: "person.2", selected: "person.2.fill" }}
          md="group"
        />
        <NativeTabs.Trigger.Label>{t("owner.nav.drivers")}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="stats" contentStyle={contentStyle}>
        <NativeTabs.Trigger.Icon
          sf={{ default: "chart.bar", selected: "chart.bar.fill" }}
          md="bar_chart"
        />
        <NativeTabs.Trigger.Label>{t("owner.nav.stats")}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
