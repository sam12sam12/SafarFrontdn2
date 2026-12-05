import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, TextInput, View } from "react-native";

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
  /** Local photo URIs already uploaded and waiting in the composer tray. */
  stagedImages?: string[];
  /** Opens the library and appends the uploaded photos to the tray. */
  onPickImages?: () => void;
  onRemoveImage?: (uri: string) => void;
  uploadingImages?: boolean;
};

function formatDuration(milliseconds: number) {
  const total = Math.max(0, Math.round(milliseconds / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** The pinned chat input: photo picker, mic, growing text field, send. Recording
 * replaces the row with a live meter and cancel/send. Picked photos sit in a
 * WhatsApp-style tray above the input so a caption can be typed below them
 * before anything is sent. Shared by the passenger chat and the owner inbox. */
export function ChatComposer({
  value,
  onChangeText,
  onSend,
  onSendVoice,
  sending,
  stagedImages = [],
  onPickImages,
  onRemoveImage,
  uploadingImages,
}: Props) {
  const { t } = useTranslation();
  const recorder = useVoiceRecorder({ onSend: onSendVoice });
  const canSend = (value.trim().length > 0 || stagedImages.length > 0) && !sending;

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
    <View className="bg-card border-t border-border pt-2.5 pb-3">
      {stagedImages.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 px-3 pb-2"
        >
          {stagedImages.map((uri) => (
            <View key={uri} className="w-16 h-16 rounded-md overflow-hidden bg-disable">
              <Image
                cachePolicy="disk"
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
                source={{ uri, width: 200, height: 200 }}
              />
              <Ripple
                onPress={() => onRemoveImage?.(uri)}
                accessibilityLabel={t("support.removePhoto")}
                className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/60 items-center justify-center"
              >
                <Icon name="close" size={12} color={colors.onPrimary} />
              </Ripple>
            </View>
          ))}
        </ScrollView>
      ) : null}

      <View className="flex-row items-end gap-1.5 px-3">
        <Ripple
          onPress={onPickImages}
          disabled={uploadingImages}
          accessibilityLabel={t("support.attachPhotos")}
          className="w-10 h-10 rounded-full items-center justify-center"
        >
          <Icon
            name={uploadingImages ? "hourglass-empty" : "photo-library"}
            size={21}
            color={uploadingImages ? colors.primary : colors.muted}
          />
        </Ripple>

        <Ripple
          onPress={recorder.start}
          accessibilityLabel={t("support.recordVoice")}
          className="w-10 h-10 rounded-full items-center justify-center"
        >
          <Icon name="mic" size={21} color={colors.muted} />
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
    </View>
  );
}
