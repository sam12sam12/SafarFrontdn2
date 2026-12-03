import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getData, patchData, postData } from "@/lib/api/client";
import { toDriver, type DriverDTO } from "@/lib/api/mappers";
import type { City, Driver, DriverStatus } from "@/lib/api/types";
import { queryKeys } from "./queryKeys";

export function useDrivers(status?: DriverStatus | "all") {
  return useQuery({
    queryKey: queryKeys.drivers.list(status),
    queryFn: async () => {
      const rows = await getData<DriverDTO[]>("/drivers", {
        ...(status && status !== "all" ? { status } : {}),
      });
      return rows.map(toDriver);
    },
  });
}

/** `driverId` is a roster id, or "me" for the driver app's own record. */
export function useDriver(driverId?: string) {
  return useQuery({
    queryKey: queryKeys.drivers.detail(driverId ?? "none"),
    queryFn: async () => {
      const url = driverId === "me" ? "/drivers/me" : `/drivers/${driverId}`;
      return toDriver(await getData<DriverDTO>(url));
    },
    enabled: Boolean(driverId),
  });
}

export type AddDriverInput = {
  name: string;
  phone: string;
  /** Carries the driver role: the driver app signs in with this address. */
  email: string;
  base: City;
  photoUri?: string;
};

export type UpdateDriverInput = {
  driverId: string;
  name: string;
  phone: string;
  email: string;
  base: City;
  vehicleModel?: string;
  plate?: string;
  canTakeTrips?: boolean;
};

/** Owner editing the roster record — the same hook the driver's own edit
 * screen saves through, so both stay one shape. */
export function useUpdateDriver() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ driverId, ...input }: UpdateDriverInput) => {
      const dto = await patchData<DriverDTO>(
        driverId === "me" ? "/drivers/me" : `/drivers/${driverId}`,
        input,
      );
      return toDriver(dto);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.drivers.all });
    },
  });
}

export function useAddDriver() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: AddDriverInput) => {
      // A picked photo is a local file URI the API can't read: photo upload
      // isn't wired yet, so only an already-hosted URL is sent.
      const isHosted = input.photoUri?.startsWith("http");
      const dto = await postData<DriverDTO>("/drivers", {
        name: input.name,
        phone: input.phone,
        email: input.email,
        base: input.base,
        ...(isHosted ? { photoUrl: input.photoUri } : {}),
      });
      return toDriver(dto);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.drivers.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.owner("month") });
    },
  });
}
