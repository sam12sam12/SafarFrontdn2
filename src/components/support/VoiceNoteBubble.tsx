import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { AudioWaveformView } from "react-native-waveform-player";
import { useCSSVariable } from "uniwind";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { useCachedAudioUri } from "@/hooks/useCachedAudioUri";
import { evictCachedFile } from "@/utils/audioCacheService";

type Props = {
  uri: string;
  /** Own bubbles sit on the brand tint, so the track uses its own soft fill. */
  isUser: boolean;
};

/** WhatsApp-style voice note, ported from Bazar56: the play/pause button,
 * real decoded waveform, time label and speed control all come from
 * react-native-waveform-player's native view — this only colours it to the
 * surrounding bubble and turns off its own background so it sits flush.
 * `uri` is resolved through the disk cache first (useCachedAudioUri) so a
 * replay of an already-downloaded note loads from local disk; the player's
 * own native loading state covers a first-ever fetch. A failed load or a
 * playback error swaps in a retry chip that evicts the bad file and remounts
 * the player fresh via `key`. */
export function VoiceNoteBubble({ uri, isUser }: Props) {
  const { t } = useTranslation();
  const resolvedUri = useCachedAudioUri(uri);
  const [hasError, setHasError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [primary, disb, secText] = useCSSVariable([
    "--color-primary",
    "--color-disable",
    "--color-secText",
  ]) as string[];

  const accent = primary;
  const track = isUser ? primary : disb;
  const label = secText;

  // `AudioWaveformView`/expo-audio's source resolution tracks this prop by
  // reference, not value — an inline `{ uri: resolvedUri }` literal would be a
  // "new" source on every re-render, re-triggering its internal
  // resolve-and-setState cycle. Memoizing by the one value that matters keeps
  // the reference stable until the uri itself changes.
  const source = useMemo(() => ({ uri: resolvedUri }), [resolvedUri]);

  const handleRetry = () => {
    evictCachedFile(uri);
    setHasError(false);
    setRetryKey((key) => key + 1);
  };

  if (hasError) {
    return (
      <Ripple onPress={handleRetry} className="w-56 h-12 rounded-full overflow-hidden">
        <View className="flex-1 flex-row items-center justify-center gap-2">
          <Icon name="refresh" size={18} color={accent} />
          <Text className="text-xs font-bold" style={{ color: label }}>
            {t("support.voiceLoadError")}
          </Text>
        </View>
      </Ripple>
    );
  }

  return (
    <View className="w-56">
      <AudioWaveformView
        key={retryKey}
        source={source}
        showBackground={false}
        playButtonColor={accent}
        playedBarColor={accent}
        unplayedBarColor={track}
        timeColor={label}
        speedColor={label}
        speedBackgroundColor={track}
        barWidth={3}
        barGap={2}
        style={{ height: 46 }}
        onLoadError={() => setHasError(true)}
        onPlayerStateChange={(event) => {
          if (event?.state === "error") setHasError(true);
        }}
      />
    </View>
  );
}
