import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { db, respond, wait } from "@/lib/db";
import type { City, Driver, DriverStatus } from "@/lib/db/types";
import { initialsOf } from "@/lib/format";
import { queryKeys } from "./queryKeys";

async function fetchDrivers(status?: DriverStatus | "all"): Promise<Driver[]> {
  const items =
    !status || status === "all"
      ? db.drivers
      : db.drivers.filter((driver) => driver.status === status);
  return respond([...items]);
}

export function useDrivers(status?: DriverStatus | "all") {
  return useQuery({
    queryKey: queryKeys.drivers.list(status),
    queryFn: () => fetchDrivers(status),
  });
}

export function useDriver(driverId?: string) {
  return useQuery({
    queryKey: queryKeys.drivers.detail(driverId ?? "none"),
    queryFn: () => respond(db.drivers.find((driver) => driver.id === driverId) ?? null),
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
    mutationFn: async (input: UpdateDriverInput) => {
      await wait(450);
      const driver = db.drivers.find((item) => item.id === input.driverId);
      if (!driver) throw new Error("Driver not found");

      driver.name = input.name;
      driver.initials = initialsOf(input.name);
      driver.phone = input.phone;
      driver.email = input.email;
      if (driver.base !== input.base) {
        driver.base = input.base;
        driver.homeTerminal =
          input.base === "Kabul" ? "Kabul — Company Chowk" : "Kandahar (Eidgah Gate)";
      }
      if (input.vehicleModel !== undefined) driver.vehicleModel = input.vehicleModel;
      if (input.plate !== undefined) driver.plate = input.plate;
      if (input.canTakeTrips !== undefined) driver.canTakeTrips = input.canTakeTrips;
      return driver;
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
      await wait(600);
      const driver: Driver = {
        id: `d-${Date.now()}`,
        name: input.name,
        initials: initialsOf(input.name),
        rating: 4.8,
        tripsThisMonth: 0,
        totalTrips: 0,
        base: input.base,
        status: "free",
        statusNote: `At ${input.base} base · just added`,
        phone: input.phone,
        email: input.email,
        vehicleModel: "Toyota Fielder 2018",
        plate: "—",
        joinedLabel: "New",
        homeTerminal: input.base === "Kabul" ? "Kabul — Company Chowk" : "Kandahar (Eidgah Gate)",
        emergencyContact: "—",
        canTakeTrips: true,
        photo: input.photoUri ? { uri: input.photoUri } : undefined,
      };
      db.drivers.unshift(driver);
      return driver;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.drivers.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.owner("month") });
    },
  });
}
