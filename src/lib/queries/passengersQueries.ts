import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  addSavedPassenger,
  getDefaultPaymentMethod,
  getSavedPassengers,
  removeSavedPassenger,
  setDefaultPaymentMethod,
  type AddSavedPassengerInput,
} from "../api/passengersApi";
import type { PaymentMethod } from "../api/types";
import { QUERY_KEYS } from "./queryKeys";

export type { AddSavedPassengerInput };

export function useSavedPassengersQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.savedPassengers,
    queryFn: getSavedPassengers,
  });
}

export function useAddSavedPassengerMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AddSavedPassengerInput) => addSavedPassenger(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.savedPassengers });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.profile });
    },
  });
}

export function useRemoveSavedPassengerMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (passengerId: string) => removeSavedPassenger(passengerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.savedPassengers });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.profile });
    },
  });
}

export function useDefaultPaymentMethodQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.defaultPayment,
    queryFn: getDefaultPaymentMethod,
  });
}

export function useSetDefaultPaymentMethodMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (method: PaymentMethod) => setDefaultPaymentMethod(method),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.defaultPayment });
    },
  });
}
