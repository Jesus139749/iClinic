import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { SlotCell } from "../interfaces/SlotCell";
import { AgendaLegend } from "./AgendaLegend";
import type { ShiftSlotsGridProps } from "./interfaces/ShiftSlotsGridProps";

function getCellStyle(cell: SlotCell) {
  if (cell.slot?.status === "available") {
    return { box: "border-green-600 bg-green-50", text: "text-green-700" };
  }
  if (cell.slot?.status === "unavailable") {
    return { box: "border-slate-300 bg-slate-100", text: "text-slate-400" };
  }
  return {
    box: `border-dashed border-slate-300 bg-white ${cell.past ? "opacity-40" : ""}`,
    text: "text-slate-400",
  };
}

function getAccessibilityLabel(cell: SlotCell): string {
  if (cell.slot?.status === "available") return `${cell.time}, disponível`;
  if (cell.slot?.status === "unavailable") return `${cell.time}, indisponível (reservado)`;
  return `${cell.time}, não cadastrado`;
}

export function ShiftSlotsGrid({ shift, cells, busyTime, disabled, onPressCell }: ShiftSlotsGridProps) {
  return (
    <View className="mb-4 rounded-2xl border border-slate-200 bg-white p-4">
      <Text className="mb-1 text-base font-bold text-slate-800">Horários — {shift.label}</Text>
      <Text className="mb-3 text-xs text-slate-500">
        Toque para cadastrar ou remover. Cada horário dura 30 minutos.
      </Text>

      <View className="flex-row flex-wrap justify-between gap-y-2">
        {cells.map((cell) => {
          const style = getCellStyle(cell);
          const busy = busyTime === cell.time;

          return (
            <Pressable
              key={cell.time}
              accessibilityRole="button"
              accessibilityLabel={getAccessibilityLabel(cell)}
              disabled={disabled}
              onPress={() => onPressCell(cell)}
              className={`h-11 w-[23%] flex-row items-center justify-center rounded-lg border ${style.box}`}
            >
              {busy ? (
                <ActivityIndicator size="small" color="#2F80ED" />
              ) : (
                <>
                  {cell.slot?.status === "unavailable" ? (
                    <Ionicons name="lock-closed" size={11} color="#94A3B8" style={{ marginRight: 3 }} />
                  ) : null}
                  {!cell.slot && !cell.past ? (
                    <Ionicons name="add" size={12} color="#94A3B8" style={{ marginRight: 1 }} />
                  ) : null}
                  <Text className={`text-sm font-bold ${style.text}`}>{cell.time}</Text>
                </>
              )}
            </Pressable>
          );
        })}
      </View>

      <AgendaLegend
        square
        items={[
          { label: "Disponível", className: "bg-green-600" },
          { label: "Indisponível", className: "bg-slate-300" },
          { label: "Não cadastrado", className: "border border-dashed border-slate-400 bg-white" },
        ]}
      />
    </View>
  );
}
