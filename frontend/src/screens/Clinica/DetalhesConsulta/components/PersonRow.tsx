import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import type { PersonRowProps } from "./interfaces/PersonRowProps";

export function PersonRow({ icon, name, highlight, details }: PersonRowProps) {
  return (
    <View className="flex-row items-center">
      <View className="h-14 w-14 items-center justify-center rounded-full bg-blue-50">
        <Ionicons name={icon} size={22} color="#2F80ED" />
      </View>
      <View className="ml-4 flex-1">
        <Text className="text-base font-bold text-slate-800">{name}</Text>
        {highlight ? <Text className="mt-0.5 text-sm font-semibold text-[#2F80ED]">{highlight}</Text> : null}
        {details.map((detail) => (
          <Text key={detail} className="mt-0.5 text-sm text-slate-500">
            {detail}
          </Text>
        ))}
      </View>
    </View>
  );
}
