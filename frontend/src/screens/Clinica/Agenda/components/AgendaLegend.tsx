import { Text, View } from "react-native";
import type { AgendaLegendProps } from "./interfaces/AgendaLegendProps";

export function AgendaLegend({ items, square = false }: AgendaLegendProps) {
  return (
    <View className="mt-3 flex-row flex-wrap gap-x-4 gap-y-2">
      {items.map((item) => (
        <View key={item.label} className="flex-row items-center">
          <View className={`mr-1.5 ${square ? "h-2.5 w-2.5 rounded-sm" : "h-2.5 w-2.5 rounded-full"} ${item.className}`} />
          <Text className="text-xs text-slate-500">{item.label}</Text>
        </View>
      ))}
    </View>
  );
}
