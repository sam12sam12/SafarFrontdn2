import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  addDriver,
  deleteDriver,
  getDriver,
  getDrivers,
  	updateDriver,
	updateDriverAvailability,
	type AddDriverInput,
  type UpdateDriverInput,
} from "../api/driversApi";
import type { DriverStatus } from "../api/types";
import { findCachedDriver } from "./cachedRows";
import { QUERY_KEYS } from "./queryKeys";

export type { AddDriverInput, UpdateDriverInput };

export function useDriversQuery(status?: DriverStatus | "all") {
  return useQuery({
    queryKey: QUERY_KEYS.drivers.list(status),
    queryFn: () => getDrivers(status),
  });
}

/** `driverId` is a roster id, or "me" for the driver app's own record. */
export function useDriverQuery(driverId?: string) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: QUERY_KEYS.drivers.detail(driverId ?? "none"),
    queryFn: () => getDriver(driverId as string),
    enabled: Boolean(driverId),
    // The roster row is already known when a driver card is opened; keep it
    // visible while the detail request runs (or fails).
    initialData: () => findCachedDriver(queryClient, driverId),
    initialDataUpdatedAt: 0,
    gcTime: 30 * 60_000,
  });
}

/** Owner editing the roster record — the same hook the driver's own edit
 * screen saves through, so both stay one shape. */
export function useUpdateDriverMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateDriverInput) => updateDriver(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.drivers.all });
    },
  });
}

export function useUpdateDriverAvailabilityMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driverId, canTakeTrips }: { driverId: string; canTakeTrips: boolean }) =>
      updateDriverAvailability(driverId, canTakeTrips),
    onSuccess: (driver) => {
      queryClient.setQueryData(QUERY_KEYS.drivers.detail(driver.id), driver);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.drivers.all });
    },
  });
}

export function useDeleteDriverMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (driverId: string) => deleteDriver(driverId),
    onSuccess: (_result, driverId) => {
      queryClient.removeQueries({ queryKey: QUERY_KEYS.drivers.detail(driverId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.drivers.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.stats.owner("month") });
    },
  });
}

export function useAddDriverMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AddDriverInput) => addDriver(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.drivers.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.stats.owner("month") });
    },
  });
}
