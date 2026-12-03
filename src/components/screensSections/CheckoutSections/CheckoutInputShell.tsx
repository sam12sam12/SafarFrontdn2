import type { ReactNode } from "react";
import { Text, View } from "react-native";

import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/utils/cn";
import { colors } from "@/utils/theme";

/** The one bordered input frame the checkout form uses: leading glyph, the
 * field itself, and its error underneath. */
export function CheckoutInputShell({
  icon,
  error,
  children,
}: {
  icon: IconName;
  error?: string;
  children: ReactNode;
}) {
  return (
    <View>
      <View
        className={cn(
          "flex-row items-center gap-2 rounded-base bg-elevated border px-3 py-1",
          error ? "border-error" : "border-secBorder",
        )}
      >
        <Icon name={icon} size={16} color={error ? colors.error : colors.secText} />
        {children}
      </View>
      {error ? <Text className="text-sm text-error mt-1.5">{error}</Text> : null}
    </View>
  );
}
