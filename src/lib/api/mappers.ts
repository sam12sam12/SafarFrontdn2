import type { ImageSourcePropType } from "react-native";

import { absoluteUrl } from "./absoluteUrl";
import type { Driver, Trip, TripDriver } from "./types";

/** A driver as the API sends it: the same record, but the photo is a URL the
 * server owns rather than an asset bundled into the app. */
export type DriverDTO = Omit<Driver, "photo"> & { photoUrl?: string | null };

/** The one conversion between the API's driver and the app's: every component
 * already renders `driver.photo` as an `ImageSource`, so the URL is wrapped
 * once here instead of in each card. */
export function toDriver(dto: DriverDTO): Driver {
  const { photoUrl, ...driver } = dto;
  const uri = absoluteUrl(photoUrl);
  return {
    ...driver,
    photo: uri ? ({ uri } as ImageSourcePropType) : undefined,
  };
}

/** A trip's embedded captain, as the API sends it (photo is a URL). */
type TripDriverDTO = Omit<TripDriver, "photo"> & { photoUrl?: string | null };

export type TripDTO = Omit<Trip, "driver"> & { driver?: TripDriverDTO };

/** Wrap the embedded captain's photo URL once, same as the roster mapper. */
export function toTrip(dto: TripDTO): Trip {
  const source = dto.driver;
  // The captain is embedded data, not a guarantee: an older API build can
  // send just an id here, and a spread of a non-object would throw mid-render.
  if (!source || typeof source !== "object") return dto as Trip;
  const { photoUrl, ...driver } = source as TripDriverDTO;
  const uri = absoluteUrl(photoUrl);
  return { ...dto, driver: { ...driver, photo: uri ? { uri } : undefined } };
}
