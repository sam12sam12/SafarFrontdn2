import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";

import { showToast } from "@/components/ui/Toast";
import { presignUpload } from "@/lib/api/uploadsApi";

// The backend signs the PUT for exactly this content type, so the upload has
// to send the identical header or storage rejects it as a signature mismatch.
// Matches useVoiceRecorder's AAC-in-.m4a output.
const VOICE_UPLOAD_CONTENT_TYPE = "audio/m4a";

/** Presign + PUT for one already-recorded voice note. Two round trips —
 * presign against our API, then PUT the bytes straight to storage — neither
 * of which sends the audio through the API. */
export function useVoiceUpload() {
  const { t } = useTranslation();
  const [isUploading, setIsUploading] = useState(false);

  const upload = useCallback(
    async (localUri: string): Promise<string | undefined> => {
      setIsUploading(true);
      try {
        const { uploadUrl, publicUrl } = await presignUpload("voice");
        const fileBlob = await (await fetch(localUri)).blob();

        const putResponse = await fetch(uploadUrl, {
          method: "PUT",
          body: fileBlob,
          headers: { "Content-Type": VOICE_UPLOAD_CONTENT_TYPE },
        });
        if (!putResponse.ok) throw new Error(`Upload failed: ${putResponse.status}`);

        return publicUrl;
      } catch (error) {
        console.error("Voice upload failed:", error);
        showToast("error", t("support.voiceUploadFailedTitle"), t("support.voiceUploadFailedBody"));
        return undefined;
      } finally {
        setIsUploading(false);
      }
    },
    [t],
  );

  return { upload, isUploading };
}
