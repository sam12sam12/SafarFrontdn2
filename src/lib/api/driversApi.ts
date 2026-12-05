import { getData, patchData, postData } from "./client";
import { toDriver, type DriverDTO } from "./mappers";
import type { City, Driver, DriverStatus } from "./types";

export async function getDrivers(status?: DriverStatus | "all"): Promise<Driver[]> {
  const rows = await getData<DriverDTO[]>("/drivers", {
    ...(status && status !== "all" ? { status } : {}),
  });
  return rows.map(toDriver);
}

/** `driverId` is a roster id, or "me" for the driver app's own record. */
export async function getDriver(driverId: string): Promise<Driver> {
  const url = driverId === "me" ? "/drivers/me" : `/drivers/${driverId}`;
  return toDriver(await getData<DriverDTO>(url));
}

export type AddDriverInput = {
  name: string;
  phone: string;
  /** Carries the driver role: the driver app signs in with this address. */
  email: string;
  vehicleModel: string;
  plate: string;
  base: City;
  photoUri?: string;
};

export async function addDriver(input: AddDriverInput): Promise<Driver> {
  // A picked photo is a local file URI the API can't read; only an
  // already-hosted URL is sent until the picker uploads it.
  const isHosted = input.photoUri?.startsWith("http");
  const dto = await postData<DriverDTO>("/drivers", {
    name: input.name,
    phone: input.phone,
    email: input.email,
    vehicleModel: input.vehicleModel,
    plate: input.plate,
    base: input.base,
    ...(isHosted ? { photoUrl: input.photoUri } : {}),
  });
  return toDriver(dto);
}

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

export async function updateDriver({ driverId, ...input }: UpdateDriverInput): Promise<Driver> {
  const dto = await patchData<DriverDTO>(
    driverId === "me" ? "/drivers/me" : `/drivers/${driverId}`,
    input,
  );
  return toDriver(dto);
}
