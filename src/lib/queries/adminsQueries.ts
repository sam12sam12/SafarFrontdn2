import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getAdmins, inviteAdmin, type AdminsOverview } from "../api/adminsApi";

const ADMINS_KEY = ["admins"] as const;

export function useAdminsQuery() {
  return useQuery({ queryKey: ADMINS_KEY, queryFn: getAdmins });
}

export function useInviteAdminMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: inviteAdmin,
    onSuccess: (data: AdminsOverview) => {
      queryClient.setQueryData(ADMINS_KEY, data);
      queryClient.invalidateQueries({ queryKey: ADMINS_KEY });
    },
  });
}
