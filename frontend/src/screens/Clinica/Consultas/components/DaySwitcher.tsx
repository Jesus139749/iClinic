import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { DaySwitcherProps } from "./interfaces/DaySwitcherProps";

export function DaySwitcher({ label, onPrevious, onNext, onToday }: DaySwitcherProps) {
  return (
    <View className="h-11 flex-1 flex-row items-center rounded-xl border border-slate-200 bg-white">
      <Pressable accessibilityRole="button" accessibilityLabel="Dia anterior" onPress={onPrevious} className="h-full justify-center px-2">
        <Ionicons name="chevron-back" size={16} color="#2F80ED" />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}. Toque para voltar para hoje`}
        onPress={onToday}
        className="h-full flex-1 flex-row items-center justify-center"
      >
        <Ionicons name="calendar" size={14} color="#2F80ED" />
        <Text numberOfLines={1} className="ml-1.5 text-sm font-semibold text-slate-800">
          {label}
        </Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Próximo dia" onPress={onNext} className="h-full justify-center px-2">
        <Ionicons name="chevron-forward" size={16} color="#2F80ED" />
      </Pressable>
    </View>
  );
}
