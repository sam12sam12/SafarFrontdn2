import { useTranslation } from "react-i18next";
import { Text, TextInput, View } from "react-native";

import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import { useVoiceRecorder } from "@/hooks/useVoiceRecorder";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  onSend: () => void;
  /** Called once a recording finishes; the caller uploads and sends it. */
  onSendVoice: (uri: string, durationSeconds: number) => void | Promise<void>;
  sending?: boolean;
};

function formatDuration(milliseconds: number) {
  const total = Math.max(0, Math.round(milliseconds / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** The pinned chat input: mic, growing text field, send. Recording replaces the
 * row with a live meter and cancel/send, so the same control works for text
 * and voice in both the passenger's support chat and the owner's inbox. */
export function ChatComposer({ value, onChangeText, onSend, onSendVoice, sending }: Props) {
  const { t } = useTranslation();
  const recorder = useVoiceRecorder({ onSend: onSendVoice });
  const canSend = value.trim().length > 0 && !sending;

  if (recorder.isRecording) {
    return (
      <View className="flex-row items-center gap-2 bg-card border-t border-border px-3 pt-2.5 pb-3">
        <Ripple
          onPress={recorder.cancel}
          accessibilityLabel={t("support.cancelRecording")}
          className="w-10 h-10 rounded-full items-center justify-center"
        >
          <Icon name="delete-outline" size={22} color={colors.muted} />
        </Ripple>

        <View className="flex-1 flex-row items-center gap-2 rounded-full bg-elevated border border-border px-4 py-2 h-10">
          <View className="w-2.5 h-2.5 rounded-full bg-error" />
          <View className="flex-1 flex-row items-center justify-center gap-0.5 h-5 overflow-hidden">
            {recorder.meterBars.map((level, index) => (
              <View
                key={index}
                style={{ height: `${level * 100}%` }}
                className="w-0.5 rounded-full bg-primarySolid"
              />
            ))}
          </View>
          <Text className="text-sm text-text">{formatDuration(recorder.durationMillis)}</Text>
        </View>

        <Ripple
          onPress={recorder.stopAndSend}
          accessibilityLabel={t("support.send")}
          className="w-10 h-10 rounded-full bg-primarySolid items-center justify-center"
        >
          <Icon name="send" size={18} color={colors.onPrimary} />
        </Ripple>
      </View>
    );
  }

  return (
    <View className="flex-row items-end gap-2 bg-card border-t border-border px-3 pt-2.5 pb-3">
      <Ripple
        onPress={recorder.start}
        accessibilityLabel={t("support.recordVoice")}
        className="w-10 h-10 rounded-full items-center justify-center"
      >
        <Icon name="mic" size={22} color={colors.muted} />
      </Ripple>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={t("support.composerPlaceholder")}
        placeholderTextColor={colors.placeholder}
        multiline
        className="flex-1 max-h-28 rounded-2xl bg-elevated border border-border px-4 py-1.5 text-base-lg text-text"
        style={{ textAlignVertical: "center" }}
      />

      <Ripple
        onPress={onSend}
        disabled={!canSend}
        accessibilityLabel={t("support.send")}
        accessibilityState={{ disabled: !canSend }}
        className={cn(
          "w-10 h-10 rounded-full items-center justify-center",
          canSend ? "bg-primarySolid" : "bg-disable",
        )}
      >
        <Icon name="send" size={18} color={canSend ? colors.onPrimary : colors.muted} />
      </Ripple>
    </View>
  );
}
