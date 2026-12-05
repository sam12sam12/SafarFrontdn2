import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useEffect, useMemo } from "react";
import { Text, View } from "react-native";
import { useCSSVariable } from "uniwind";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { cn } from "@/utils/cn";

type Props = {
  uri: string;
  durationSeconds?: number | null;
  isUser: boolean;
};

function formatDuration(seconds: number) {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

/** A voice note with a play/pause control and its length. Built on expo-audio
 * (already a dependency) rather than a native-only waveform view, so the same
 * bubble works on a device and in the browser preview. */
export function VoiceNoteBubble({ uri, durationSeconds, isUser }: Props) {
  const source = useMemo(() => ({ uri }), [uri]);
  const player = useAudioPlayer(source);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    return () => player.release();
  }, [player]);

  const playing = status.playing;
  const elapsed = status.currentTime ?? 0;
  const total = status.duration || durationSeconds || 0;
  // The bubble is brand-tinted, so the player uses the primary ink rather than
  // a separate green accent.
  const [accent, tint] = useCSSVariable(["--color-primary", "--color-primarySoft"]) as string[];
  const track = isUser ? tint : "#E2E8F0";
  const progress = total > 0 ? Math.min(1, elapsed / total) : 0;

  const toggle = () => {
    if (playing) {
      player.pause();
      return;
    }
    if (status.didJustFinish || elapsed >= total) player.seekTo(0);
    player.play();
  };

  return (
    <View className="flex-row items-center gap-2.5 w-56">
      <Ripple
        onPress={toggle}
        accessibilityLabel={playing ? "Pause voice message" : "Play voice message"}
        className="w-9 h-9 rounded-full items-center justify-center"
        style={{ backgroundColor: track }}
      >
        <Icon name={playing ? "pause" : "play-arrow"} size={20} color={accent} />
      </Ripple>

      <View className="flex-1">
        <View className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: track }}>
          <View
            className={cn("h-full rounded-full")}
            style={{ width: `${progress * 100}%`, backgroundColor: accent }}
          />
        </View>
        <View className="flex-row items-center justify-between mt-0.5">
          <Icon name="graphic-eq" size={12} color={accent} />
          <Text className="text-2xs" style={{ color: accent }}>
            {formatDuration(playing || elapsed > 0 ? elapsed : total)}
          </Text>
        </View>
      </View>
    </View>
  );
}
