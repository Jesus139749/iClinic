import { Pressable, ScrollView, Text, View } from "react-native";
import type { DoctorSelectorProps } from "./interfaces/DoctorSelectorProps";

export function DoctorSelector({ doctors, selectedId, onSelect, onSeeAll }: DoctorSelectorProps) {
  return (
    <View className="mb-4 rounded-2xl border border-slate-200 bg-white p-4">
      <View className="mb-3 flex-row items-center justify-between">
        <Text className="text-base font-bold text-slate-800">Médico</Text>
        <Pressable accessibilityRole="link" onPress={onSeeAll} hitSlop={8}>
          <Text className="text-xs font-bold text-[#2F80ED]">Ver todos</Text>
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
        {doctors.map((doctor) => {
          const selected = doctor.id === selectedId;
          return (
            <Pressable
              key={doctor.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onSelect(doctor.id)}
              className={`h-12 justify-center rounded-full border px-4 ${
                selected ? "border-[#2F80ED] bg-[#2F80ED]" : "border-[#2F80ED] bg-white"
              }`}
            >
              <Text className={`text-xs font-bold ${selected ? "text-white" : "text-[#2F80ED]"}`}>{doctor.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
