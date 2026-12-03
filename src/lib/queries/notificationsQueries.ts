import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getData, patchData } from "@/lib/api/client";
import type { AppNotification, NotificationRole } from "@/lib/api/types";
import { queryKeys } from "./queryKeys";

function sorted(items: AppNotification[]) {
  return [...items].sort((a, b) => b.at.localeCompare(a.at));
}

export function useNotifications(role: NotificationRole) {
  return useQuery({
    queryKey: queryKeys.notifications.list(role),
    queryFn: async () => {
      const rows = await getData<AppNotification[]>("/notifications");
      // The API returns the signed-in account's own inbox; the role keeps each
      // portal's cache separate.
      return sorted(rows.filter((item) => item.role === role));
    },
  });
}

/** Unread count for the given role — drives the header bell badge. */
export function useUnreadCount(role: NotificationRole) {
  const query = useNotifications(role);
  const count = (query.data ?? []).filter((item) => !item.read).length;
  return { count, query };
}

export function useMarkAllRead(role: NotificationRole) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => patchData<{ updated: number }>("/notifications/read-all"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

export function useMarkRead(role: NotificationRole) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      patchData<AppNotification>(`/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.list(role) });
    },
  });
}
