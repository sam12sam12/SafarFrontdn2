import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { deleteData, getData, patchData, postData } from "@/lib/api/client";
import type {
  PaymentMethod,
  SavedPassenger,
  SavedPassengerRelation,
} from "@/lib/api/types";
import { queryKeys } from "./queryKeys";

export function useSavedPassengers() {
  return useQuery({
    queryKey: queryKeys.savedPassengers,
    queryFn: () => getData<SavedPassenger[]>("/saved-passengers"),
  });
}

type AddSavedPassengerInput = {
  name: string;
  phone: string;
  relation: SavedPassengerRelation;
};

export function useAddSavedPassenger() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AddSavedPassengerInput) =>
      postData<SavedPassenger>("/saved-passengers", input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.savedPassengers });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    },
  });
}

export function useRemoveSavedPassenger() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (passengerId: string) =>
      deleteData<{ id: string }>(`/saved-passengers/${passengerId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.savedPassengers });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    },
  });
}

export function useDefaultPaymentMethod() {
  return useQuery({
    queryKey: queryKeys.defaultPayment,
    queryFn: () => getData<PaymentMethod>("/preferences"),
  });
}

export function useSetDefaultPaymentMethod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (method: PaymentMethod) =>
      patchData<PaymentMethod>("/preferences", { defaultPaymentMethod: method }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.defaultPayment });
    },
  });
}
