import { Pressable, ScrollView, Text } from "react-native";
import type { StatusChipsProps } from "./interfaces/StatusChipsProps";

const CHIPS = [
  { status: "all", label: "Todos", border: "border-[#2F80ED]", text: "text-[#2F80ED]", fill: "bg-[#2F80ED]" },
  { status: "pending", label: "Pendentes", border: "border-amber-500", text: "text-amber-600", fill: "bg-amber-500" },
  { status: "confirmed", label: "Confirmados", border: "border-green-600", text: "text-green-600", fill: "bg-green-600" },
] as const;

export function StatusChips({ value, counts, onChange }: StatusChipsProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2" className="mb-4 grow-0">
      {CHIPS.map((chip) => {
        const selected = chip.status === value;
        return (
          <Pressable
            key={chip.status}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(chip.status)}
            className={`h-9 justify-center rounded-full border px-4 ${chip.border} ${selected ? chip.fill : "bg-white"}`}
          >
            <Text className={`text-xs font-bold ${selected ? "text-white" : chip.text}`}>
              {chip.label} ({counts[chip.status]})
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
