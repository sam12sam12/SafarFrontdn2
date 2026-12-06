import { Directory, File, Paths } from "expo-file-system";

const CACHE_DIR = new Directory(Paths.cache, "audio-cache");

// voice notes are small (a few hundred KB each); 50MB comfortably covers a
// long chat history while still guaranteeing the cache can never grow
// unbounded the way a plain "download and keep forever" approach would.
const MAX_CACHE_BYTES = 50 * 1024 * 1024;

// a generous ceiling for a single voice note (matches ~5 minutes at the
// recorder's own bitrate, see useVoiceRecorder.ts) — stops one
// unexpectedly huge or misbehaving remote file from blowing past the
// whole cache budget in a single download.
const MAX_FILE_BYTES = 20 * 1024 * 1024;

// a cached note this old gets purged outright, independent of the size
// budget above — a chat someone opened once and never returns to
// shouldn't leave its voice notes sitting on disk forever just because
// the whole cache never grew past MAX_CACHE_BYTES.
const MAX_CACHE_AGE_MS = 30 * 24 * 60 * 60 * 1000;

const inFlightDownloads = new Map<string, Promise<string>>();

// last-accessed time per cached filename, in memory only. A file's
// on-disk `lastModified` only reflects when it was *downloaded*, so
// pruning by that alone would evict a note replayed daily today in favor
// of one downloaded yesterday and never opened again — this is what
// makes eviction genuinely least-recently-*used* instead of
// least-recently-*downloaded*. Not persisted across app restarts, which
// only means eviction ordering resets to disk timestamps on a cold
// start — a soft, self-correcting default, not a correctness issue.
const lastAccessedAt = new Map<string, number>();

function markAccessed(filename: string): void {
  lastAccessedAt.set(filename, Date.now());
}

function isRemoteUri(uri: string): boolean {
  return /^https?:\/\//i.test(uri);
}

/** two independent 32-bit FNV-1a passes concatenated into one 64-bit-wide
 * identifier — turns a remote URL into a short, filesystem-safe, stable
 * cache filename. A single 32-bit hash starts colliding at around tens of
 * thousands of distinct URLs (birthday bound); doubling it pushes that
 * bound out to billions, which is what "stable identity, not a real
 * security hash" should mean in practice for a cache key. */
function fnv1a(seed: number, str: string): number {
  let hash = seed;
  for (let i = 0; i < str.length; i++) {
    hash = Math.imul(hash ^ str.charCodeAt(i), 0x01000193);
  }
  return hash >>> 0;
}

function hashUri(uri: string): string {
  const a = fnv1a(0x811c9dc5, uri);
  const b = fnv1a(0x9e3779b9, uri);
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}

function extensionOf(uri: string): string {
  const clean = uri.split(/[?#]/)[0] ?? "";
  const match = /\.([a-zA-Z0-9]{2,5})$/.exec(clean);
  return match ? `.${match[1]}` : ".m4a";
}

function ensureCacheDir(): void {
  if (!CACHE_DIR.exists) {
    CACHE_DIR.create({ intermediates: true });
  }
}

/** keeps the cache directory under MAX_CACHE_BYTES by deleting the
 * least-recently-*used* files first (see lastAccessedAt above). Runs
 * after every fresh download rather than on a timer, so it costs nothing
 * on the common "already cached" path and only does work right when the
 * cache actually grew. */
function pruneCacheIfNeeded(): void {
  const files = CACHE_DIR.list().filter(
    (entry): entry is File => entry instanceof File,
  );
  let totalBytes = files.reduce((sum, file) => sum + (file.size ?? 0), 0);
  if (totalBytes <= MAX_CACHE_BYTES) return;

  const byLeastRecentlyUsed = [...files].sort(
    (a, b) =>
      (lastAccessedAt.get(a.name) ?? a.lastModified ?? 0) -
      (lastAccessedAt.get(b.name) ?? b.lastModified ?? 0),
  );
  for (const file of byLeastRecentlyUsed) {
    if (totalBytes <= MAX_CACHE_BYTES) break;
    totalBytes -= file.size ?? 0;
    lastAccessedAt.delete(file.name);
    try {
      file.delete();
    } catch {
      // already gone, or unreadable — nothing left to clean up
    }
  }
}

let hasSweptExpiredFilesThisSession = false;

/** deletes any cached file untouched for more than MAX_CACHE_AGE_MS,
 * regardless of the size budget. Runs once per app session (the first
 * time any voice note is resolved) rather than on a timer — there's no
 * persistent background scheduler worth standing up in a phone app just
 * for this, and "once per open, opportunistically" is enough to keep
 * genuinely stale files from lingering indefinitely. */
function pruneExpiredFiles(): void {
  if (hasSweptExpiredFilesThisSession) return;
  hasSweptExpiredFilesThisSession = true;
  if (!CACHE_DIR.exists) return;

  const cutoff = Date.now() - MAX_CACHE_AGE_MS;
  const files = CACHE_DIR.list().filter(
    (entry): entry is File => entry instanceof File,
  );
  for (const file of files) {
    const lastUsed = lastAccessedAt.get(file.name) ?? file.lastModified ?? 0;
    if (lastUsed < cutoff) {
      lastAccessedAt.delete(file.name);
      try {
        file.delete();
      } catch {
        // already gone, or unreadable — nothing left to clean up
      }
    }
  }
}

/** deletes whatever is at `destination` and swallows the error if there's
 * nothing there — used to clear out a partial/corrupt leftover before
 * retrying a download. */
function deleteIfExists(file: File): void {
  try {
    if (file.exists) file.delete();
  } catch {
    // already gone, or unreadable
  }
}

async function downloadToCache(uri: string): Promise<string> {
  ensureCacheDir();

  const filename = `${hashUri(uri)}${extensionOf(uri)}`;
  const destination = new File(CACHE_DIR, filename);

  if (destination.exists) {
    // a >0-byte file is trusted as complete. Android can leave a
    // partially-written file behind when a download is interrupted
    // mid-stream (documented expo-file-system behavior) — without this
    // check, that corrupt leftover would look like a valid cache hit
    // forever and silently play a broken/truncated clip on every visit.
    if (destination.size > 0) {
      markAccessed(filename);
      return destination.uri;
    }
    deleteIfExists(destination);
  }

  const abortController = new AbortController();
  try {
    const downloaded = await File.downloadFileAsync(uri, destination, {
      idempotent: true,
      signal: abortController.signal,
      onProgress: ({ bytesWritten, totalBytes }) => {
        if (bytesWritten > MAX_FILE_BYTES || totalBytes > MAX_FILE_BYTES) {
          abortController.abort();
        }
      },
    });
    markAccessed(filename);
    pruneCacheIfNeeded();
    return downloaded.uri;
  } catch (error) {
    console.error("Error caching audio file:", error);
    // an aborted or failed download can leave a partial file behind —
    // clear it so the next attempt doesn't mistake it for a valid cache
    // hit (same corruption risk as the pre-existing-file check above).
    deleteIfExists(destination);
    return uri;
  }
}

/** synchronous — true only if a complete (non-empty) cached copy of this
 * uri is already on disk. No async work, no download: just the same
 * `.exists`/`.size` check downloadToCache itself trusts as "valid". */
function cachedFileIfExists(uri: string): string | null {
  const filename = `${hashUri(uri)}${extensionOf(uri)}`;
  const destination = new File(CACHE_DIR, filename);
  if (destination.exists && destination.size > 0) {
    markAccessed(filename);
    return destination.uri;
  }
  return null;
}

/** kicks off a background download for this uri if one isn't already
 * in flight — fire-and-forget, nothing awaits this. Its only job is to
 * have a local copy ready for the *next* time this uri is needed; the
 * current play is handled by whatever resolvePlaybackUri already
 * returned. */
function warmCache(uri: string): void {
  if (inFlightDownloads.has(uri)) return;
  const promise = downloadToCache(uri)
    // A platform without the filesystem API (Expo web) must not turn a warm-up
    // into an unhandled rejection — the caller keeps streaming the remote url.
    .catch(() => uri)
    .finally(() => {
      inFlightDownloads.delete(uri);
    });
  inFlightDownloads.set(uri, promise);
}

/** drops the cached copy of this uri, if any — for when playback itself
 * reports an error, since a file that fails to play can't be trusted just
 * because it downloaded without throwing. The next resolvePlaybackUri
 * call for this uri falls back to the remote source and re-downloads a
 * fresh copy instead of retrying the same possibly-corrupt local file. */
export function evictCachedFile(uri: string): void {
  if (!uri || !isRemoteUri(uri)) return;
  try {
    const filename = `${hashUri(uri)}${extensionOf(uri)}`;
    lastAccessedAt.delete(filename);
    deleteIfExists(new File(CACHE_DIR, filename));
  } catch {
    // no filesystem here — there is nothing cached to evict
  }
}

/** resolves the uri to actually hand the waveform player right now — a
 * remote `https://` uri that's already cached resolves to the local file
 * immediately; one that isn't resolves to the original remote uri
 * unchanged (with a background download kicked off so next time it's
 * local) rather than making the caller wait. That's deliberate: the
 * waveform player has its own native `loading` state — a spinner in
 * place of the play button, no interaction until it's ready — so a
 * genuine first-ever fetch is already handled by the same UI every other
 * chat app's voice player shows for that case. This is purely
 * synchronous, so there's no "still resolving" state for a caller to
 * juggle. A `file://` uri (something just recorded on this device) has
 * nothing to cache and passes through untouched. */
export function resolvePlaybackUri(uri: string): string {
  if (!uri || !isRemoteUri(uri)) {
    return uri;
  }

  try {
    pruneExpiredFiles();

    const cached = cachedFileIfExists(uri);
    if (cached) return cached;

    warmCache(uri);
  } catch (error) {
    // Expo web (and anything else without a writable cache) simply streams the
    // remote url; a cache that cannot exist must never break playback.
    console.warn("Audio cache unavailable, streaming remote uri:", error);
  }
  return uri;
}
