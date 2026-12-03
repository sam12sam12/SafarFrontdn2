import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../api/passengersApi";
import type { AppNotification, NotificationRole } from "../api/types";
import { QUERY_KEYS } from "./queryKeys";

function sorted(items: AppNotification[]) {
  return [...items].sort((a, b) => b.at.localeCompare(a.at));
}

/** The API returns the signed-in account's own inbox; the role keeps each
 * portal's cache separate. */
export function useNotificationsQuery(role: NotificationRole) {
  return useQuery({
    queryKey: QUERY_KEYS.notifications.list(role),
    queryFn: async () => {
      const rows = await getNotifications();
      return sorted(rows.filter((item) => item.role === role));
    },
  });
}

/** Unread count for the given role — drives the header bell badge. */
export function useUnreadCountQuery(role: NotificationRole) {
  const query = useNotificationsQuery(role);
  const count = (query.data ?? []).filter((item) => !item.read).length;
  return { count, query };
}

export function useMarkAllNotificationsReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications.all });
    },
  });
}

export function useMarkNotificationReadMutation(role: NotificationRole) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications.list(role) });
    },
  });
}
