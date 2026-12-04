import AsyncStorage from "@react-native-async-storage/async-storage";

// Bump the version if the intro should be shown again after a redesign.
const WELCOME_SEEN_KEY = "safar.welcome.seen.v1";

/** True once the visitor has pressed Continue on the service intro. Storage
 * failures fall back to "not seen" so a fresh visitor is never dumped into
 * the app without context. */
export async function hasSeenWelcome(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(WELCOME_SEEN_KEY)) === "1";
  } catch {
    return false;
  }
}

export async function markWelcomeSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(WELCOME_SEEN_KEY, "1");
  } catch {
    // Non-fatal: the intro just shows again next launch.
  }
}
