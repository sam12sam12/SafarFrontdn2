import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useEffect, useMemo } from "react";
import { Text, View } from "react-native";
import { useCSSVariable } from "uniwind";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { cn } from "@/utils/cn";

type Props = {
  uri: string;
  /** Own bubbles sit on the brand tint, so the track uses its own soft fill. */
  isUser: boolean;
};

function formatDuration(seconds: number) {
  const total = Math.max(0, Math.round(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** Web counterpart of the native waveform bubble. `react-native-waveform-player`
 * is a native-only Fabric view — it throws on web — so the browser build uses
 * expo-audio's web player with a progress bar instead. Same sizing, colours and
 * behaviour (play/pause, elapsed/total, replay from the start). Metro picks this
 * file for web and `VoiceNoteBubble.tsx` for iOS/Android. */
export function VoiceNoteBubble({ uri, isUser }: Props) {
  const source = useMemo(() => ({ uri }), [uri]);
  const player = useAudioPlayer(source);
  const status = useAudioPlayerStatus(player);
  const [primary, disable, secText] = useCSSVariable([
    "--color-primary",
    "--color-disable",
    "--color-secText",
  ]) as string[];

  useEffect(() => {
    return () => player.release();
  }, [player]);

  const playing = status.playing;
  const elapsed = status.currentTime ?? 0;
  const total = status.duration || 0;
  const track = isUser ? primary : disable;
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
        <Icon name={playing ? "pause" : "play-arrow"} size={20} color={primary} />
      </Ripple>

      <View className="flex-1">
        <View className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: track }}>
          <View
            className={cn("h-full rounded-full")}
            style={{ width: `${progress * 100}%`, backgroundColor: primary }}
          />
        </View>
        <View className="flex-row items-center justify-between mt-0.5">
          <Icon name="graphic-eq" size={12} color={primary} />
          <Text className="text-2xs" style={{ color: secText }}>
            {formatDuration(playing || elapsed > 0 ? elapsed : total)}
          </Text>
        </View>
      </View>
    </View>
  );
}
