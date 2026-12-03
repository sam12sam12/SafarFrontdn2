import { Text, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

type Props = {
  sectionLabel: string;
  name: string;
  phone: string;
  initials: string;
  seatsLabel: string;
};

/** The passenger this booking belongs to, on the page itself and not only
 * inside the request list. */
export function BookingCustomerCard(props: Props) {
  return (
    <Card className="p-4">
      <Text className="text-2xs font-bold uppercase tracking-[1.2px] text-muted">
        {props.sectionLabel}
      </Text>
      <View className="flex-row items-center gap-3 mt-1.5">
        <Avatar initials={props.initials} size="md" />
        <View className="flex-1">
          <Text className="text-md font-bold text-text" numberOfLines={1}>
            {props.name}
          </Text>
          <Text className="text-sm text-secText mt-0.5">{props.phone}</Text>
        </View>
        <Badge label={props.seatsLabel} tone="slate" compact />
      </View>
    </Card>
  );
}
