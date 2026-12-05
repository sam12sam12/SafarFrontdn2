import * as ImagePicker from "expo-image-picker";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";

import { showToast } from "@/components/ui/Toast";
import { presignUpload } from "@/lib/api/uploadsApi";

// The backend presigns image PUTs for exactly this type (see
// SafarBackend/src/utils/storage/instance.ts). ImagePicker's `quality` already
// compresses on device; on web the original bytes are sent with this header,
// which is what the signed URL requires.
const IMAGE_UPLOAD_CONTENT_TYPE = "image/jpeg";

/** Opens the photo library, then presigns + PUTs each picked photo straight to
 * storage — the same two-round-trip flow as voice notes. Returns the public
 * URLs of whichever photos uploaded successfully. */
export function useImageUpload() {
  const { t } = useTranslation();
  const [isUploading, setIsUploading] = useState(false);

  const pickAndUpload = useCallback(
    async (limit = 4): Promise<string[]> => {
      if (limit <= 0) return [];

      let result: ImagePicker.ImagePickerResult;
      try {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsMultipleSelection: limit > 1,
          selectionLimit: limit,
          quality: 0.7,
          preferredAssetRepresentationMode:
            ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
        });
      } catch (error) {
        console.error("Image picker failed:", error);
        return [];
      }
      if (result.canceled) return [];

      const assets = result.assets.slice(0, limit);
      const urls: string[] = [];
      setIsUploading(true);

      try {
        for (const asset of assets) {
          const { uploadUrl, publicUrl } = await presignUpload("image");
          const blob = await (await fetch(asset.uri)).blob();
          const putResponse = await fetch(uploadUrl, {
            method: "PUT",
            body: blob,
            headers: { "Content-Type": IMAGE_UPLOAD_CONTENT_TYPE },
          });
          if (!putResponse.ok) throw new Error(`Upload failed: ${putResponse.status}`);
          urls.push(publicUrl);
        }
        return urls;
      } catch (error) {
        console.error("Image upload failed:", error);
        showToast(
          "error",
          t("support.imageUploadFailedTitle"),
          t("support.imageUploadFailedBody"),
        );
        return urls;
      } finally {
        setIsUploading(false);
      }
    },
    [t],
  );

  return { pickAndUpload, isUploading };
}
