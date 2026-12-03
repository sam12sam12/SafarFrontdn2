import {
  AudioQuality,
  IOSOutputFormat,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
  type RecordingOptions,
} from "expo-audio";
import { File } from "expo-file-system";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { showToast } from "@/components/ui/Toast";

// expo-audio's HIGH_QUALITY preset targets music (stereo, 128kbps) — far more
// than a spoken note needs. Same container/encoder as the presets, tuned for
// speech: mono, 64kbps. Roughly a quarter of the size, which matters twice —
// upload bandwidth and how many notes fit the local playback cache.
const RECORDING_OPTIONS: RecordingOptions = {
  extension: ".m4a",
  sampleRate: 44100,
  numberOfChannels: 1,
  bitRate: 64000,
  isMeteringEnabled: true,
  android: {
    // Without an explicit android.extension the file lands as `.mp4`, which
    // Android's MIME lookup reports as video/mp4 — the exact mislabel that
    // used to fail upload validation.
    extension: ".m4a",
    outputFormat: "mpeg4",
    audioEncoder: "aac",
  },
  ios: {
    extension: ".m4a",
    outputFormat: IOSOutputFormat.MPEG4AAC,
    audioQuality: AudioQuality.MEDIUM,
    linearPCMBitDepth: 16,
    linearPCMIsBigEndian: false,
    linearPCMIsFloat: false,
  },
  web: {
    mimeType: "audio/webm",
    bitsPerSecond: 64000,
  },
};

const METER_BAR_COUNT = 40;
// A note this long is already an outlier for a message; auto-finishing keeps
// upload size bounded no matter how long someone holds the mic open.
const MAX_RECORDING_MS = 5 * 60 * 1000;
// Mirrors the backend's 1..600 second check, so a too-short tap is explained
// here instead of failing a round trip.
const MIN_RECORDING_SECONDS = 1;

/** iOS/Android report metering in dBFS (~-160 silence to 0 max); speech rarely
 * dips below -50, so that is the floor. A small minimum keeps a bar visible. */
const normalizeMetering = (db: number | undefined) => {
  if (db === undefined) return 0.08;
  return Math.max(0.08, Math.min(1, (db + 50) / 50));
};

export function useVoiceRecorder({
  onSend,
}: {
  onSend: (uri: string, durationSeconds: number) => void | Promise<void>;
}) {
  const { t } = useTranslation();
  const [meterBars, setMeterBars] = useState<number[]>([]);
  const isFinishingRef = useRef(false);
  // The recorder resets `durationMillis` to 0 as it leaves the recording
  // state, so the last polled value is captured *before* stop() is called.
  const lastDurationMillisRef = useRef(0);
  const recorder = useAudioRecorder(RECORDING_OPTIONS);
  const recorderState = useAudioRecorderState(recorder, 100);

  const finish = useCallback(
    async (shouldSend: boolean) => {
      const durationSeconds = Math.round(lastDurationMillisRef.current / 1000);

      try {
        await recorder.stop();
      } catch (error) {
        console.error("Error stopping voice recording:", error);
      }

      const uri = recorder.uri;

      if (shouldSend && uri) {
        if (durationSeconds < MIN_RECORDING_SECONDS) {
          showToast("warning", t("support.recordingTooShortTitle"), t("support.recordingTooShortBody"));
        } else {
          try {
            await onSend(uri, durationSeconds);
          } catch (error) {
            console.error("Error sending voice message:", error);
          }
          return;
        }
      }

      if (uri) {
        try {
          new File(uri).delete();
        } catch {
          // already gone, or unreadable — nothing left to clean up
        }
      } else if (shouldSend) {
        console.error("useVoiceRecorder: recorder.uri was empty after stop().");
        showToast("error", t("support.recordingFailedTitle"), t("support.recordingFailedBody"));
      }
    },
    [recorder, onSend, t],
  );

  const finishOnce = useCallback(
    async (shouldSend: boolean) => {
      if (isFinishingRef.current) return;
      isFinishingRef.current = true;
      await finish(shouldSend);
    },
    [finish],
  );

  // Rides on the recorder's own 100ms poll instead of a second timer calling
  // getStatus() on the same cadence (one native bridge call per tick, not two).
  useEffect(() => {
    if (!recorderState?.isRecording) {
      setMeterBars((prev) => (prev.length === 0 ? prev : []));
      return;
    }

    lastDurationMillisRef.current = recorderState.durationMillis ?? 0;
    setMeterBars((prev) =>
      [...prev, normalizeMetering(recorderState.metering)].slice(-METER_BAR_COUNT),
    );

    if ((recorderState.durationMillis ?? 0) >= MAX_RECORDING_MS) {
      finishOnce(true);
    }
  }, [recorderState?.isRecording, recorderState?.durationMillis, recorderState?.metering, finishOnce]);

  const start = async () => {
    try {
      const { granted } = await requestRecordingPermissionsAsync();
      if (!granted) {
        showToast("error", t("support.micPermissionTitle"), t("support.micPermissionBody"));
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      isFinishingRef.current = false;
      lastDurationMillisRef.current = 0;
    } catch (error) {
      console.error("Error starting voice recording:", error);
      showToast("error", t("support.recordingFailedTitle"), t("support.recordingFailedBody"));
    }
  };

  const cancel = async () => {
    if (!recorderState?.isRecording) return;
    await finishOnce(false);
  };

  const stopAndSend = async () => {
    if (!recorderState?.isRecording) return;
    await finishOnce(true);
  };

  return {
    isRecording: recorderState?.isRecording ?? false,
    durationMillis: recorderState?.durationMillis ?? 0,
    meterBars,
    start,
    cancel,
    stopAndSend,
  };
}
