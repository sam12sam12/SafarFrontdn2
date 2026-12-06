import { getData, postData } from "./client";
import type { DriverPayout } from "./types";

export async function getDriverPayouts(driverId: string): Promise<DriverPayout[]> {
  return getData<DriverPayout[]>(`/drivers/${driverId}/payouts`);
}

export type SettlePayoutInput = {
  driverId: string;
  periodStart?: string;
  amount?: number;
  note?: string;
};

export async function settleDriverPayout({
  driverId,
  ...input
}: SettlePayoutInput): Promise<DriverPayout> {
  return postData<DriverPayout>(`/drivers/${driverId}/payouts`, input);
}
