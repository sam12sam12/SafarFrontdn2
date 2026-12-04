import { Text, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Ripple } from "@/components/ui/Ripple";
import type { PassengerProfileScreen } from "@/hooks/usePassengerProfile";

export function ProfileIdentityCard({ screen }: { screen: PassengerProfileScreen }) {
  const { t, router, identity, isSignedIn } = screen;

  return (
    <Card className="flex-row items-center gap-3 p-3">
      <Avatar
        initials={identity.initials || "AP"}
        photo={identity.avatarUrl ? { uri: identity.avatarUrl } : undefined}
        size="lg"
        verified={isSignedIn}
      />
      <View className="flex-1">
        <Text className="text-lg font-bold text-text">{identity.name}</Text>
        <Text className="text-base text-secText mt-0.5">{identity.subtitle}</Text>
      </View>
      {/* Nothing to edit until there is an account behind the profile. */}
      {isSignedIn ? (
        <Ripple
          onPress={() => router.push("/passenger/profile-edit")}
          accessibilityLabel={t("profile.edit")}
          className="w-8 h-8 rounded-full bg-disable items-center justify-center"
        >
          <Icon name="edit" size={17} color="#64748B" />
        </Ripple>
      ) : null}
    </Card>
  );
}
