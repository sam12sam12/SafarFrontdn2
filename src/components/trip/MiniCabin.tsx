import { View } from "react-native";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { useCSSVariable } from "uniwind";

import { CAR_CABIN_BODY } from "@/components/passenger/CarCabin";

type Props = {
  /** Seat ids held by this booking, e.g. ["02"] or ["01","02","03","04"]. */
  seats: string[];
  /** Shell width in px — height follows the cabin's aspect ratio. */
  width?: number;
  /** Cancelled bookings keep the layout but drop the highlight. */
  muted?: boolean;
  /** "glass" sits on the brand gradient: translucent shell, white seats. */
  variant?: "default" | "glass";
  className?: string;
};

// Seat blocks in the cabin's 320 × 388 coordinate space — the same geometry as
// the full `CabinManifest` (driver card top-left, seat 01 beside it, 02–04
// across the back row).
const CELLS = [
  { id: "01", x: 179.5, y: 73.7, w: 102.1, h: 112.5 },
  { id: "02", x: 19.2, y: 248.3, w: 88.5, h: 116.4 },
  { id: "03", x: 115.7, y: 248.3, w: 88.5, h: 116.4 },
  { id: "04", x: 212.2, y: 248.3, w: 88.5, h: 116.4 },
];

/**
 * The manifest cabin reduced to a thumbnail. Same shell, glass, console, door
 * handles, dashed body and seat positions as the big cabin — only the labels
 * are replaced by a passenger glyph, so a 44px row still reads as a car.
 */
export function MiniCabin({ seats, width = 44, muted, variant = "default", className }: Props) {
  const [elevated, primary, secBorder, text, onPrimary] = useCSSVariable([
    "--color-elevated",
    "--color-primary",
    "--color-secBorder",
    "--color-text",
    "--color-onPrimary",
  ]) as string[];

  // On the brand gradient the light shell disappears, so the same geometry is
  // drawn in glass: translucent body, white outline, white held seats.
  const glass = variant === "glass";
  const shellFill = glass ? "rgba(255,255,255,0.08)" : elevated;
  const shellStroke = glass ? onPrimary : muted ? secBorder : primary;
  const detailStroke = glass ? "rgba(255,255,255,0.35)" : secBorder;
  const consoleFill = glass ? "rgba(255,255,255,0.35)" : secBorder;
  const handleFill = glass ? onPrimary : text;
  const emptyFill = glass ? "rgba(255,255,255,0.1)" : elevated;
  const emptyStroke = glass ? "rgba(255,255,255,0.45)" : secBorder;

  // Stroke widths are given in screen pixels and converted into the cabin's
  // 320 × 388 space, so every pill stays visible at thumbnail size.
  const unit = 320 / width;
  const px = (value: number) => value * unit;

  return (
    <View style={{ width, aspectRatio: 320 / 388 }} className={className}>
      <Svg width="100%" height="100%" viewBox="0 0 320 388">
        <Path
          d={CAR_CABIN_BODY}
          fill={shellFill}
          stroke={shellStroke}
          strokeWidth={px(1.6)}
          strokeDasharray={`${px(4.6)} ${px(3.2)}`}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* windshield, rear glass and floor pan */}
        <Path
          d="M76 54 Q160 26 244 54"
          fill="none"
          stroke={detailStroke}
          strokeWidth={px(1.2)}
          strokeLinecap="round"
        />
        <Path
          d="M88 332 Q160 358 232 332"
          fill="none"
          stroke={detailStroke}
          strokeWidth={px(1.2)}
          strokeLinecap="round"
        />
        <Path
          d="M48 214 C48 196 64 184 86 184 L234 184 C256 184 272 196 272 214"
          fill="none"
          stroke={detailStroke}
          strokeWidth={px(0.9)}
          opacity={0.55}
        />

        {/* centre console */}
        <Rect x={149} y={76} width={22} height={232} rx={11} fill={consoleFill} opacity={0.8} />

        {/* door handles */}
        <Rect x={4} y={112} width={11} height={30} rx={5.5} fill={handleFill} opacity={0.9} />
        <Rect x={4} y={264} width={11} height={30} rx={5.5} fill={handleFill} opacity={0.9} />
        <Rect x={305} y={112} width={11} height={30} rx={5.5} fill={handleFill} opacity={0.9} />
        <Rect x={305} y={264} width={11} height={30} rx={5.5} fill={handleFill} opacity={0.9} />

        {CELLS.map((cell) => {
          const held = seats.includes(cell.id) && !muted;
          const cx = cell.x + cell.w / 2;
          const cy = cell.y + cell.h / 2;

          return (
            <G key={cell.id}>
              <Rect
                x={cell.x}
                y={cell.y}
                width={cell.w}
                height={cell.h}
                rx={px(2.4)}
                fill={held ? (glass ? onPrimary : primary) : emptyFill}
                stroke={held ? (glass ? onPrimary : primary) : emptyStroke}
                strokeWidth={px(0.9)}
              />
              {held ? (
                <>
                  <Circle cx={cx} cy={cy - px(2.6)} r={px(1.8)} fill={glass ? primary : onPrimary} />
                  <Rect
                    x={cx - px(3.4)}
                    y={cy - px(0.4)}
                    width={px(6.8)}
                    height={px(2.9)}
                    rx={px(1.45)}
                    fill={glass ? primary : onPrimary}
                  />
                </>
              ) : null}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}
