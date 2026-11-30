import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import type { InfoRowProps } from "./interfaces/InfoRowProps";

export function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <View className="mt-4 flex-row">
      <Ionicons name={icon} size={16} color="#2F80ED" style={{ marginTop: 2 }} />
      <View className="ml-3 flex-1">
        <Text className="text-xs text-slate-500">{label}</Text>
        <Text className="mt-0.5 text-base text-slate-800">{value}</Text>
      </View>
    </View>
  );
}
