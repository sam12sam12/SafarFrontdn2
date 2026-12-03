import { cn } from "@/utils/cn";
import { View } from "react-native";

type Props = {
  className?: string;
};

export function Skeleton({ className }: Props) {
  return <View className={cn("bg-skeleton rounded-base", className)} />;
}
