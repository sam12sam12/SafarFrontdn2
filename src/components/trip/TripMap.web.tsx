import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import type { City, Driver } from "@/lib/api/types";
import { colors } from "@/utils/theme";
import { Avatar } from "../ui/Avatar";

// Highway 1 (Ring Road) endpoints — the embed is driven in either direction.
const KANDAHAR = "31.6133,65.7101";
const KABUL = "34.5553,69.2075";
const COORDS: Record<City, string> = { Kandahar: KANDAHAR, Kabul: KABUL };

type Props = { height?: number; driver?: Driver; from?: City; to?: City };

/** Web renderer — react-native-maps is native-only, so on web we frame Google
 * Maps' embed, which draws the real road route between the two endpoints. The
 * driver's profile floats over the start of the corridor. */
export function TripMap({ height = 180, driver, from = "Kandahar", to = "Kabul" }: Props) {
  const { t } = useTranslation();
  // Google's classic `maps?saddr=…&output=embed` URL is refused inside an
  // iframe (it renders blank), and the Embed API needs an API key. OSM's
  // export view needs neither, so the map draws with both endpoints marked.
  const src = (() => {
    const [fromLat, fromLon] = COORDS[from].split(",").map(Number);
    const [toLat, toLon] = COORDS[to].split(",").map(Number);
    const bbox = [
      Math.min(fromLon, toLon) - 1.5,
      Math.min(fromLat, toLat) - 1.2,
      Math.max(fromLon, toLon) + 1.5,
      Math.max(fromLat, toLat) + 1.2,
    ]
      .map((n) => n.toFixed(3))
      .join(",");
    return (
      "https://www.openstreetmap.org/export/embed.html" +
      `?bbox=${bbox}&layer=mapnik` +
      `&marker=${fromLat},${fromLon}&mlat=${toLat}&mlon=${toLon}`
    );
  })();

  return (
    <View
      className="rounded-xl overflow-hidden bg-primarySoft border border-border relative"
      style={{ height }}
    >
      <iframe
        src={src}
        title={`${t(`common.${from.toLowerCase()}`)} → ${t(`common.${to.toLowerCase()}`)}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        style={{ border: 0, width: "100%", height: "100%", backgroundColor: colors.primarySoft }}
      />
      {driver ? (
        <View       className="absolute top-3 left-3 flex-row items-center gap-2 rounded-full bg-card/95 border border-border pl-1 pr-3 py-1 shadow-md">
          <Avatar initials={driver.initials} photo={driver.photo} size="xs" verified />
          <Text className="text-xs font-bold text-text" numberOfLines={1}>
            {driver.name}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
