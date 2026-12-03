import { postData } from "./client";

export type PresignedUpload = { uploadUrl: string; publicUrl: string };

/** Asks the API for a short-lived PUT URL. The bytes go straight to object
 * storage — the API never sees the file. */
export async function presignUpload(kind: "image" | "voice"): Promise<PresignedUpload> {
  return postData<PresignedUpload>("/uploads/presign", { kind });
}
