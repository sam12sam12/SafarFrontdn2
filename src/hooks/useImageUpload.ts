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

/** Picks photos and later uploads them — two separate steps, exactly like
 * Bazar56: picking only stages the local uris so the composer can preview
 * them and the caption can be typed below, and the upload happens once, at
 * send time. Uploading on pick would waste a real upload for every photo the
 * user then removes, and would make the tray wait on the network. */
export function useImageUpload() {
  const { t } = useTranslation();
  const [isUploading, setIsUploading] = useState(false);

  /** Opens the photo library and returns the picked local uris. Nothing is
   * uploaded here. */
  const pickImages = useCallback(async (limit = 4): Promise<string[]> => {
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

    return result.assets.slice(0, limit).map((asset) => asset.uri);
  }, []);

  /** Presigns + PUTs each staged photo straight to storage, one at a time.
   * Returns the public urls, or `undefined` when any of them failed — a
   * partial gallery is never sent. The failure toast is shown here so every
   * call site doesn't repeat it. */
  const uploadMany = useCallback(
    async (localUris: string[]): Promise<string[] | undefined> => {
      if (localUris.length === 0) return [];
      setIsUploading(true);
      try {
        const urls: string[] = [];
        for (const localUri of localUris) {
          const { uploadUrl, publicUrl } = await presignUpload("image");
          const blob = await (await fetch(localUri)).blob();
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
        return undefined;
      } finally {
        setIsUploading(false);
      }
    },
    [t],
  );

  return { pickImages, uploadMany, isUploading };
}
