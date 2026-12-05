/** The five receipts a support bubble can show, copied from Bazar56's chat:
 * a local optimistic send is `pending`, the server's acknowledgement is
 * `sent`, the other device fetching it is `delivered`, and the other side
 * opening the thread is `seen`. `failed` only ever comes from a rejected
 * send. */
export type SupportMessageStatus = "pending" | "sent" | "delivered" | "seen" | "failed";

/** The later of two ISO instants, tolerating null/undefined/invalid values.
 * Used so a live watermark can only improve on the REST snapshot, never
 * regress it. */
export function laterIso(
  a: string | null | undefined,
  b: string | null | undefined,
): string | null {
  if (!a) return b ?? null;
  if (!b) return a;
  return Date.parse(a) >= Date.parse(b) ? a : b;
}

/** Derives one of my own bubbles' receipts from the other side's watermarks. */
export function deriveSupportMessageStatus({
  isPending,
  isFailed,
  messageAt,
  otherLastReadAt,
  otherLastDeliveredAt,
}: {
  isPending?: boolean;
  isFailed?: boolean;
  messageAt: string;
  otherLastReadAt?: string | null;
  otherLastDeliveredAt?: string | null;
}): SupportMessageStatus {
  if (isFailed) return "failed";
  if (isPending) return "pending";

  const sentAt = Date.parse(messageAt);
  if (!Number.isFinite(sentAt)) return "sent";

  const readAt = otherLastReadAt ? Date.parse(otherLastReadAt) : Number.NaN;
  if (Number.isFinite(readAt) && readAt >= sentAt) return "seen";

  const deliveredAt = otherLastDeliveredAt ? Date.parse(otherLastDeliveredAt) : Number.NaN;
  if (Number.isFinite(deliveredAt) && deliveredAt >= sentAt) return "delivered";

  return "sent";
}
