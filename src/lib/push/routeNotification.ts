import { useRouter } from "expo-router";

import { useSessionStore } from "@/Stores/useSessionStore";

type Router = ReturnType<typeof useRouter>;

const asId = (value: unknown) => (typeof value === "string" && value ? value : undefined);

/**
 * Opens the screen a notification is about. The type decides the destination;
 * the role decides which portal it lives in (an owner can be in any of the
 * three). Unknown types land on the inbox rather than doing nothing.
 */
export function routeNotification(router: Router, data: Record<string, unknown>) {
  const type = typeof data.type === "string" ? data.type : "";
  const role = useSessionStore.getState().role;
  const tripId = asId(data.tripId);
  const bookingId = asId(data.bookingId);
  const conversationId = asId(data.conversationId);

  if (type === "support_message") {
    if (role === "owner" && conversationId) {
      router.push({ pathname: "/owner/chat/[id]", params: { id: conversationId } });
    } else if (role === "driver") {
      router.push("/driver/support");
    } else {
      // Tab destinations switch tabs instead of stacking a route on top.
      router.navigate(role === "owner" ? "/owner/chats" : "/passenger/support");
    }
    return;
  }

  if (type === "support_reply") {
    if (role === "driver") router.push("/driver/support");
    else router.navigate(role === "owner" ? "/owner/chats" : "/passenger/support");
    return;
  }

  if (type.startsWith("booking")) {
    // The desk opens the request itself; the passenger opens the ticket they
    // were notified about, not a generic list.
    if (role === "owner" && bookingId) {
      router.push({ pathname: "/owner/booking/[id]", params: { id: bookingId } });
    } else if (role === "driver" && tripId) {
      router.push({ pathname: "/driver/trip/[id]", params: { id: tripId } });
    } else if (role === "driver") {
      router.navigate("/driver");
    } else if (bookingId) {
      router.push({ pathname: "/passenger/booking/[id]", params: { id: bookingId } });
    } else {
      router.navigate("/passenger/bookings");
    }
    return;
  }

  if (type.startsWith("trip")) {
    if (role === "driver" && tripId) {
      router.push({ pathname: "/driver/trip/[id]", params: { id: tripId } });
    } else if (role === "owner" && tripId) {
      router.push({ pathname: "/owner/trip/[id]", params: { id: tripId } });
    } else if (role === "driver") {
      router.navigate("/driver");
    } else if (tripId) {
      router.push({ pathname: "/passenger/trip/[id]", params: { id: tripId } });
    } else {
      router.navigate("/passenger/bookings");
    }
    return;
  }

  if (type === "payout_paid") {
    router.navigate("/driver/stats");
    return;
  }

  if (type === "payment_collected" && role === "owner" && bookingId) {
    router.push({ pathname: "/owner/booking/[id]", params: { id: bookingId } });
    return;
  }

  router.push(`/${role}/notifications`);
}
