import * as Clipboard from "expo-clipboard";
import { Linking, Platform, Share } from "react-native";

import { showToast } from "@/components/ui/Toast";

type ShareArgs = {
  title: string;
  message: string;
  /** Shown only when the platform has no share sheet and the text is copied. */
  copiedTitle: string;
  copiedBody: string;
  failedTitle: string;
  failedBody: string;
};

/** A real share sheet where one exists; on web it uses the Web Share API and
 * falls back to the clipboard, so the button never lies. */
export async function shareMessage({
  title,
  message,
  copiedTitle,
  copiedBody,
  failedTitle,
  failedBody,
}: ShareArgs) {
  try {
    if (Platform.OS === "web") {
      const nav = globalThis.navigator as Navigator & {
        share?: (data: { title: string; text: string }) => Promise<void>;
      };
      if (typeof nav.share === "function") {
        await nav.share({ title, text: message });
        return;
      }
      await Clipboard.setStringAsync(message);
      showToast("success", copiedTitle, copiedBody);
      return;
    }

    await Share.share({ title, message });
  } catch {
    try {
      await Clipboard.setStringAsync(message);
      showToast("success", copiedTitle, copiedBody);
    } catch {
      showToast("error", failedTitle, failedBody);
    }
  }
}

export async function callPhone(phone?: string) {
  const number = phone?.replace(/[^\d+]/g, "");
  if (!number) return false;
  try {
    await Linking.openURL(`tel:${number}`);
    return true;
  } catch {
    return false;
  }
}

export async function sendSms(phone?: string, body?: string) {
  const number = phone?.replace(/[^\d+]/g, "");
  if (!number) return false;
  const query = body ? `?body=${encodeURIComponent(body)}` : "";
  try {
    await Linking.openURL(`sms:${number}${query}`);
    return true;
  } catch {
    return false;
  }
}

export async function openExternal(url: string) {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

export async function copyText(text: string) {
  try {
    await Clipboard.setStringAsync(text);
    return true;
  } catch {
    return false;
  }
}
