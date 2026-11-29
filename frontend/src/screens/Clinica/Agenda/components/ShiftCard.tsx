import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { ShiftStatus } from "../interfaces/ShiftStatus";
import type { ShiftSummary } from "../interfaces/ShiftSummary";
import type { ShiftCardProps } from "./interfaces/ShiftCardProps";

const STYLES = {
  available: {
    card: "border-green-500 bg-green-50/40",
    iconBox: "bg-green-100",
    icon: "#16A34A",
    status: "text-green-600",
  },
  unavailable: {
    card: "border-slate-300 bg-slate-50",
    iconBox: "bg-slate-200",
    icon: "#64748B",
    status: "text-slate-500",
  },
  empty: {
    card: "border-dashed border-slate-300 bg-white",
    iconBox: "bg-slate-100",
    icon: "#94A3B8",
    status: "text-slate-400",
  },
} satisfies Record<ShiftStatus, object>;

function getStatusLabel({ status, free, total }: ShiftSummary): string {
  if (status === "empty") return "Sem horários";
  if (status === "unavailable") return "Indisponível";
  return free === total ? "Disponível" : `${free}/${total} livres`;
}

export function ShiftCard({ shift, summary, selected, onPress }: ShiftCardProps) {
  const style = STYLES[summary.status];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${shift.label}, ${getStatusLabel(summary)}`}
      onPress={onPress}
      className={`mb-3 flex-row items-center rounded-xl px-3 py-3 ${selected ? "border-2" : "border"} ${style.card}`}
    >
      <View className={`h-10 w-10 items-center justify-center rounded-full ${style.iconBox}`}>
        <Ionicons name={shift.icon} size={20} color={style.icon} />
      </View>
      <View className="ml-3 flex-1">
        <Text className="text-sm font-bold text-slate-800">{shift.label}</Text>
        <Text className="mt-0.5 text-xs text-slate-500">
          {shift.start} – {shift.end}
        </Text>
      </View>
      <Text className={`mr-2 text-xs font-bold ${style.status}`}>{getStatusLabel(summary)}</Text>
      <Ionicons name={selected ? "chevron-down" : "chevron-forward"} size={16} color="#94A3B8" />
    </Pressable>
  );
}
