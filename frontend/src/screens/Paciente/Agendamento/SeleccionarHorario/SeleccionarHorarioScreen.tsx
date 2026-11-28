import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../../../components/Button";
import { ErrorBox, Loading } from "../../../../components/Feedback";
import { useLoad } from "../../../../hooks/useLoad";
import { getClinic } from "../../../../services/clinicSearchService";
import type {
  AvailabilityDay,
  AvailabilityPeriod,
  AvailabilitySlot,
  DoctorAvailability,
} from "../../../../services/appointmentAvailabilityService";
import type { SelectAppointmentTimeProps } from "./interfaces/SelectAppointmentTimeProps";

const WEEK_DAYS = ["D", "S", "T", "Q", "Q", "S", "S"];
const PERIODS: AvailabilityPeriod[] = ["morning", "afternoon"];

function getDateKey(year: number, month: number, day: number): string {
  const monthPart = String(month + 1).padStart(2, "0");
  const dayPart = String(day).padStart(2, "0");
  return `${year}-${monthPart}-${dayPart}`;
}

function getPeriodLabel(period: AvailabilityPeriod): string {
  return period === "morning" ? "Manhã" : "Tarde";
}

function getDayAvailability(
  availability: DoctorAvailability | null,
  date: string,
): AvailabilityDay | undefined {
  return availability?.days.find((day) => day.date === date);
}

function isDaySelectable(day: AvailabilityDay | undefined): boolean {
  return Boolean(
    day &&
      day.status !== "unavailable" &&
      day.slots.some((slot) => slot.status === "available"),
  );
}

function getMonthAvailability(
  availability: DoctorAvailability | null,
  month: Date,
): DoctorAvailability | null {
  if (!availability) return null;

  const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
  return availability.month === monthKey ? availability : null;
}

function getCalendarCells(month: Date): Array<number | null> {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const leadingEmptyCells = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: Array<number | null> = [
    ...Array.from({ length: leadingEmptyCells }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function getSlotButtonClassName(slot: AvailabilitySlot, selected: boolean): string {
  if (selected) return "border-[#2F80ED] bg-[#2F80ED]";
  if (slot.status === "occupied") return "border-slate-200 bg-slate-100";
  return "border-blue-200 bg-white";
}

function getSlotTextClassName(slot: AvailabilitySlot, selected: boolean): string {
  if (selected) return "font-bold text-white";
  if (slot.status === "occupied") return "text-slate-400";
  return "font-semibold text-blue-600";
}

export default function SeleccionarHorarioScreen({
  route,
  navigation,
}: SelectAppointmentTimeProps) {
  const { clinicId, specialty, doctorId } = route.params;
  const { data: clinic, loading, error, reload } = useLoad(() => getClinic(clinicId), [clinicId]);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  // A clínica ainda não fornece dados de disponibilidade por API.
  const availability: DoctorAvailability | null = null;
  const monthAvailability = getMonthAvailability(availability, month);
  const doctor = clinic?.doctors.find((item) => item.id === doctorId);
  const selectedDay = selectedDate ? getDayAvailability(monthAvailability, selectedDate) : undefined;
  const selectedSlot = selectedDay?.slots.find(
    (slot) => slot.id === selectedSlotId && slot.status === "available",
  );
  const hasValidSelection = Boolean(selectedDate && selectedSlot && doctor);

  if (loading) return <Loading fullScreen />;

  if (!clinic || !doctor) {
    return (
      <SafeAreaView className="flex-1 justify-center bg-[#F5F9FE] px-5">
        <ErrorBox
          message={
            error ??
            (clinic
              ? "Não foi possível encontrar o médico selecionado nesta clínica."
              : "Não foi possível carregar os dados da clínica.")
          }
          onRetry={reload}
        />
        <Button label="Voltar" variant="outline" onPress={() => navigation.goBack()} />
      </SafeAreaView>
    );
  }

  function handleSelectDate(date: string, day: AvailabilityDay | undefined) {
    if (!isDaySelectable(day)) return;
    setSelectedDate(date);
    setSelectedSlotId(null);
  }

  function handleSelectSlot(slot: AvailabilitySlot) {
    if (slot.status !== "available") return;
    setSelectedSlotId(slot.id);
  }

  function handleContinue() {
    if (!hasValidSelection) return;
  }

  const monthLabel = month.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const calendarCells = getCalendarCells(month);

  return (
    <SafeAreaView className="flex-1 bg-[#F5F9FE]" edges={["bottom"]}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerClassName="px-5 pb-6">
        <View className="mb-5 mt-3 flex-row items-center">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            onPress={() => navigation.goBack()}
            className="h-10 w-10 items-center justify-center rounded-full bg-white"
          >
            <Ionicons name="arrow-back" size={21} color="#2F80ED" />
          </Pressable>
          <Text className="ml-3 flex-1 text-xl font-extrabold text-slate-800">
            Selecionar Data e Horário
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Informações sobre disponibilidade"
            onPress={() =>
              Alert.alert(
                "Disponibilidade",
                "As datas e os horários serão exibidos quando a clínica cadastrar a agenda deste médico.",
              )
            }
            className="h-10 w-10 items-center justify-center rounded-full bg-white"
          >
            <Ionicons name="information-circle-outline" size={23} color="#2F80ED" />
          </Pressable>
        </View>

        <View className="flex-row items-center rounded-2xl bg-white px-4 py-4">
          {doctor.image ? (
            <Image
              source={{ uri: doctor.image }}
              className="h-16 w-16 rounded-full bg-blue-50"
              resizeMode="cover"
              accessibilityLabel={`Foto de ${doctor.name}`}
            />
          ) : (
            <View className="h-16 w-16 items-center justify-center rounded-full bg-blue-50">
              <Ionicons name="person-outline" size={30} color="#438BFF" />
            </View>
          )}
          <View className="ml-3 flex-1">
            <Text className="text-sm font-bold text-slate-800">{doctor.name}</Text>
            <Text className="mt-1 text-xs text-blue-600">{specialty}</Text>
            <View className="mt-1 flex-row items-center">
              <Ionicons name="business-outline" size={13} color="#64748B" />
              <Text className="ml-1 text-xs text-slate-500">{clinic.name}</Text>
            </View>
          </View>
        </View>

        <View className="mt-5 rounded-2xl bg-white p-4">
          <View className="mb-4 flex-row items-center justify-between">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mês anterior"
              onPress={() =>
                setMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))
              }
              className="h-9 w-9 items-center justify-center rounded-full bg-blue-50"
            >
              <Ionicons name="chevron-back" size={18} color="#2F80ED" />
            </Pressable>
            <Text className="text-base font-bold capitalize text-slate-800">{monthLabel}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Próximo mês"
              onPress={() =>
                setMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))
              }
              className="h-9 w-9 items-center justify-center rounded-full bg-blue-50"
            >
              <Ionicons name="chevron-forward" size={18} color="#2F80ED" />
            </Pressable>
          </View>

          <View className="mb-2 flex-row">
            {WEEK_DAYS.map((day, index) => (
              <Text
                key={`${day}-${index}`}
                className="w-[14.28%] py-2 text-center text-xs font-semibold text-slate-400"
              >
                {day}
              </Text>
            ))}
          </View>

          <View className="flex-row flex-wrap">
            {calendarCells.map((dayNumber, index) => {
              if (!dayNumber) return <View key={`empty-${index}`} className="h-10 w-[14.28%]" />;

              const date = getDateKey(month.getFullYear(), month.getMonth(), dayNumber);
              const dayAvailability = getDayAvailability(monthAvailability, date);
              const selectable = isDaySelectable(dayAvailability);
              const selected = date === selectedDate;
              const indicatorColor =
                dayAvailability?.status === "available"
                  ? "#22C55E"
                  : dayAvailability?.status === "partial"
                    ? "#F59E0B"
                    : "#CBD5E1";

              return (
                <Pressable
                  key={date}
                  accessibilityRole="button"
                  accessibilityLabel={`${dayNumber} de ${monthLabel}`}
                  accessibilityState={{ disabled: !selectable, selected }}
                  disabled={!selectable}
                  onPress={() => handleSelectDate(date, dayAvailability)}
                  className={`h-10 w-[14.28%] items-center justify-center rounded-full ${
                    selected ? "bg-[#2F80ED]" : ""
                  }`}
                >
                  <Text
                    className={`text-sm ${
                      selected
                        ? "font-bold text-white"
                        : selectable
                          ? "font-semibold text-slate-700"
                          : "text-slate-300"
                    }`}
                  >
                    {dayNumber}
                  </Text>
                  {dayAvailability ? (
                    <View
                      className="absolute bottom-1 h-1 w-1 rounded-full"
                      style={{ backgroundColor: selected ? "#FFFFFF" : indicatorColor }}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          <View className="mt-4 flex-row flex-wrap justify-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4">
            {[
              { label: "Disponível", color: "#22C55E" },
              { label: "Parcial", color: "#F59E0B" },
              { label: "Indisponível", color: "#CBD5E1" },
            ].map((item) => (
              <View key={item.label} className="flex-row items-center">
                <View className="mr-1.5 h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                <Text className="text-xs text-slate-500">{item.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {!monthAvailability ? (
          <View className="mt-4 flex-row items-start rounded-xl bg-blue-50 px-3 py-3">
            <Ionicons name="information-circle-outline" size={18} color="#2F80ED" />
            <Text className="ml-2 flex-1 text-sm leading-5 text-slate-600">
              A disponibilidade ainda não está cadastrada para este médico.
            </Text>
          </View>
        ) : null}

        <Text className="mb-3 mt-6 text-base font-bold text-slate-800">Horários</Text>
        {PERIODS.map((period) => {
          const slots =
            selectedDay?.slots.filter((slot) => slot.period === period) ?? [];

          return (
            <View key={period} className="mb-3 rounded-2xl bg-white px-4 py-4">
              <Text className="mb-3 text-sm font-bold text-slate-700">{getPeriodLabel(period)}</Text>
              {slots.length > 0 ? (
                <View className="flex-row flex-wrap gap-2">
                  {slots.map((slot) => {
                    const selected = slot.id === selectedSlotId;

                    return (
                      <Pressable
                        key={slot.id}
                        accessibilityRole="button"
                        accessibilityState={{
                          disabled: slot.status === "occupied",
                          selected,
                        }}
                        disabled={slot.status === "occupied"}
                        onPress={() => handleSelectSlot(slot)}
                        className={`rounded-lg border px-4 py-2.5 ${getSlotButtonClassName(slot, selected)}`}
                      >
                        <Text className={`text-sm ${getSlotTextClassName(slot, selected)}`}>
                          {slot.startsAt}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <Text className="text-sm text-slate-400">
                  Nenhum horário disponível neste período.
                </Text>
              )}
            </View>
          );
        })}

        {selectedDate && selectedSlot && doctor ? (
          <View className="mt-2 rounded-2xl border border-blue-100 bg-white px-4 py-4">
            <Text className="mb-3 text-base font-bold text-slate-800">Resumo da seleção</Text>
            <Text className="text-sm text-slate-600">
              Data: {new Date(`${selectedDate}T00:00:00`).toLocaleDateString("pt-BR")}
            </Text>
            <Text className="mt-1 text-sm text-slate-600">Horário: {selectedSlot.startsAt}</Text>
            <Text className="mt-1 text-sm text-slate-600">Médico: {doctor.name}</Text>
            <Text className="mt-1 text-sm text-slate-600">Especialidade: {specialty}</Text>
          </View>
        ) : null}
      </ScrollView>

      <View className="border-t border-slate-200 bg-white px-5 py-3">
        <Button
          label="Continuar para Revisão"
          onPress={handleContinue}
          disabled={!hasValidSelection}
          className={`w-full ${hasValidSelection ? "" : "opacity-50"}`}
        />
      </View>
    </SafeAreaView>
  );
}
