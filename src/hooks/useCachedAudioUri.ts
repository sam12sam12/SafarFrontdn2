import { resolvePlaybackUri } from "@/utils/audioCacheService";

/** Resolves a voice-message uri through the on-disk audio cache
 * (audioCacheService) — a cached uri resolves to the local file, an
 * uncached one resolves to the original uri unchanged while a download
 * warms the cache in the background for next time. resolvePlaybackUri is
 * a single synchronous filesystem check, cheap enough to just call
 * directly on every render rather than memoize — which also means a
 * retry (evict the bad file, then re-render) picks up the fresh result
 * for free, with no cache-busting param to thread through. */
export function useCachedAudioUri(uri: string): string {
  return resolvePlaybackUri(uri);
}
