import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { WEEK_DAYS, addMonths, formatMonthTitle, getCalendarCells, todayKey } from "../../../../utils/calendar";
import { AgendaLegend } from "./AgendaLegend";
import type { AgendaCalendarProps } from "./interfaces/AgendaCalendarProps";

const DOT_CLASS = { available: "bg-green-500", unavailable: "bg-slate-300" };

export function AgendaCalendar({ month, selectedDate, days, onChangeMonth, onSelectDate }: AgendaCalendarProps) {
  const today = todayKey();
  const statusByDate = new Map(days.map((day) => [day.date, day.status]));

  return (
    <View className="mb-4 rounded-2xl border border-slate-200 bg-white p-4">
      <View className="mb-3 flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mês anterior"
          onPress={() => onChangeMonth(addMonths(month, -1))}
          className="h-9 w-9 items-center justify-center rounded-xl bg-slate-50"
        >
          <Ionicons name="chevron-back" size={18} color="#2F80ED" />
        </Pressable>
        <Text className="text-base font-bold text-slate-800">{formatMonthTitle(month)}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Próximo mês"
          onPress={() => onChangeMonth(addMonths(month, 1))}
          className="h-9 w-9 items-center justify-center rounded-xl bg-slate-50"
        >
          <Ionicons name="chevron-forward" size={18} color="#2F80ED" />
        </Pressable>
      </View>

      <View className="flex-row">
        {WEEK_DAYS.map((day, index) => (
          <Text key={`${day}-${index}`} className="w-[14.28%] py-2 text-center text-xs font-bold text-slate-400">
            {day}
          </Text>
        ))}
      </View>

      <View className="flex-row flex-wrap">
        {getCalendarCells(month).map((cell) => {
          const selected = cell.inMonth && cell.date === selectedDate;
          const isToday = cell.date === today;
          const status = cell.inMonth ? statusByDate.get(cell.date) : undefined;

          return (
            <Pressable
              key={cell.date}
              accessibilityRole="button"
              accessibilityLabel={`Dia ${cell.day}`}
              accessibilityState={{ selected, disabled: !cell.inMonth }}
              disabled={!cell.inMonth}
              onPress={() => onSelectDate(cell.date)}
              className="h-11 w-[14.28%] items-center justify-center"
            >
              <View className={`h-9 w-9 items-center justify-center rounded-full ${selected ? "bg-[#2F80ED]" : ""}`}>
                <Text
                  className={`text-sm ${
                    selected
                      ? "font-bold text-white"
                      : !cell.inMonth
                        ? "text-slate-300"
                        : isToday
                          ? "font-bold text-[#2F80ED]"
                          : "font-medium text-slate-800"
                  }`}
                >
                  {cell.day}
                </Text>
              </View>
              {status ? <View className={`absolute bottom-0.5 h-1.5 w-1.5 rounded-full ${DOT_CLASS[status]}`} /> : null}
            </Pressable>
          );
        })}
      </View>

      <AgendaLegend
        items={[
          { label: "Disponível", className: DOT_CLASS.available },
          { label: "Indisponível", className: DOT_CLASS.unavailable },
        ]}
      />
    </View>
  );
}
