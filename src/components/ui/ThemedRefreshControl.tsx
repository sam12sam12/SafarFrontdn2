import { type ComponentProps } from "react";
import { RefreshControl } from "react-native";
import { useCSSVariable } from "uniwind";

type Props = ComponentProps<typeof RefreshControl>;

/** RefreshControl pre-tinted with --color-primary/--color-card, so every
 * pull-to-refresh spinner in the app matches (and flips with) the theme
 * without re-reading those tokens at every call site. Drop-in replacement
 * anywhere `refreshing`/`onRefresh` would otherwise be passed directly to a
 * plain RefreshControl — any prop here (e.g. a one-off tintColor) still
 * overrides the themed defaults. */
export default function ThemedRefreshControl(props: Props) {
  const [primary, card] = useCSSVariable([
    "--color-primary",
    "--color-card",
  ]) as string[];

  return (
    <RefreshControl
      tintColor={primary}
      colors={[primary]}
      progressBackgroundColor={card}
      {...props}
    />
  );
}
