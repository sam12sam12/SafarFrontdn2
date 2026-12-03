import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/** better-auth's Expo client wants a SecureStore-shaped store: both the
 * synchronous `getItem`/`setItem`/`deleteItem` names and the async
 * `getItemAsync`/`setItemAsync`/`deleteItemAsync` family. The browser preview
 * has no SecureStore, so it falls back to localStorage behind the same
 * interface — same keys, same session, a backend that exists on web. */
function webStore() {
  return {
    getItem: (key: string) => localStorage.getItem(key),
    setItem: (key: string, value: string) => localStorage.setItem(key, value),
    deleteItem: (key: string) => localStorage.removeItem(key),
    getItemAsync: async (key: string) => localStorage.getItem(key),
    setItemAsync: async (key: string, value: string) => localStorage.setItem(key, value),
    deleteItemAsync: async (key: string) => localStorage.removeItem(key),
  };
}

function nativeStore() {
  return {
    getItem: SecureStore.getItem,
    setItem: SecureStore.setItem,
    deleteItem: SecureStore.deleteItemAsync,
    getItemAsync: SecureStore.getItemAsync,
    setItemAsync: SecureStore.setItemAsync,
    deleteItemAsync: SecureStore.deleteItemAsync,
  };
}

export const authStorage = Platform.OS === "web" ? webStore() : nativeStore();
