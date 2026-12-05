import { Component, type ErrorInfo, type ReactNode } from "react";
import { Text, View } from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { Icon } from "@/components/ui/Icon";
import i18n from "@/utils/i18n";
import { colors } from "@/utils/theme";

type Props = { children: ReactNode };
type State = { failed: boolean };

/** Last-resort render guard. Screens handle their own query errors; this keeps
 * one unexpected render failure from leaving the whole app on a blank page. */
export class AppErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (__DEV__) console.error("Render failed", error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <View className="flex-1 bg-mainBack items-center justify-center px-6">
        <View className="w-14 h-14 rounded-full bg-error/15 items-center justify-center mb-4">
          <Icon name="error-outline" size={28} color={colors.error} />
        </View>
        <Text className="text-lg font-bold text-text text-center">
          {i18n.t("errors.crashTitle")}
        </Text>
        <Text className="text-sm text-secText text-center mt-1.5 leading-5">
          {i18n.t("errors.crashBody")}
        </Text>
        <AppButton
          label={i18n.t("common.retry")}
          className="mt-5 min-w-40"
          onPress={() => this.setState({ failed: false })}
        />
      </View>
    );
  }
}
