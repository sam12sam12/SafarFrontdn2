import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getNotificationPreferences,
  registerPushToken,
  unregisterPushToken,
  updateNotificationPreferences,
  type NotificationPreferences,
} from "../api/notificationsPreferencesApi";
import { QUERY_KEYS } from "./queryKeys";

export function useNotificationPreferencesQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.notifications.preferences,
    queryFn: getNotificationPreferences,
  });
}

export function useUpdateNotificationPreferencesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patch: Partial<NotificationPreferences>) => updateNotificationPreferences(patch),
    // The switches flip instantly; the server value replaces the optimistic one
    // as soon as it lands.
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.notifications.preferences });
      const previous = queryClient.getQueryData<NotificationPreferences>(
        QUERY_KEYS.notifications.preferences,
      );
      if (previous) {
        queryClient.setQueryData(QUERY_KEYS.notifications.preferences, {
          ...previous,
          ...patch,
        });
      }
      return { previous };
    },
    onError: (_error, _patch, context) => {
      if (context?.previous) {
        queryClient.setQueryData(QUERY_KEYS.notifications.preferences, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications.preferences });
    },
  });
}

export function useRegisterPushTokenMutation() {
  return useMutation({ mutationFn: registerPushToken });
}

export function useUnregisterPushTokenMutation() {
  return useMutation({ mutationFn: unregisterPushToken });
}
