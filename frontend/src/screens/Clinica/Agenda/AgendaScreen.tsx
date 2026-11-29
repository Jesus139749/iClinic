import { Ionicons } from "@expo/vector-icons";
import { useNavigation, type NavigationProp, type ParamListBase } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../../components/Button";
import { ErrorBox, Loading, SuccessBanner } from "../../../components/Feedback";
import { useLoad } from "../../../hooks/useLoad";
import { addSlots, clearShift, getClinicAgenda, removeSlot } from "../../../services/agendaService";
import { getRequestErrorMessage } from "../../../services/apiClient";
import type {
  AvailabilityDay,
  AvailabilityPeriod,
  AvailabilitySlot,
} from "../../../services/appointmentAvailabilityService";
import { listDoctors } from "../../../services/doctorService";
import {
  formatDayHeader,
  getMonthKey,
  isPastDate,
  isPastTime,
  startOfMonth,
  todayKey,
} from "../../../utils/calendar";
import { SHIFTS, getShift, getShiftSlotTimes } from "../../../utils/shifts";
import { AgendaCalendar } from "./components/AgendaCalendar";
import { DoctorSelector } from "./components/DoctorSelector";
import { ShiftCard } from "./components/ShiftCard";
import { ShiftSlotsGrid } from "./components/ShiftSlotsGrid";
import type { ShiftSummary } from "./interfaces/ShiftSummary";
import type { SlotCell } from "./interfaces/SlotCell";

function getShiftSummary(slots: AvailabilitySlot[], period: AvailabilityPeriod): ShiftSummary {
  const shiftSlots = slots.filter((slot) => slot.period === period);
  const free = shiftSlots.filter((slot) => slot.status === "available").length;
  const status = shiftSlots.length === 0 ? "empty" : free > 0 ? "available" : "unavailable";
  return { total: shiftSlots.length, free, status };
}

function getSlotCells(slots: AvailabilitySlot[], period: AvailabilityPeriod, date: string): SlotCell[] {
  return getShiftSlotTimes(period).map((time) => ({
    time,
    slot: slots.find((slot) => slot.startsAt === time) ?? null,
    past: isPastTime(date, time),
  }));
}

/** Substitui o dia devolvido pela API na lista do mês (dia sem horários sai da lista). */
function mergeDay(days: AvailabilityDay[], day: AvailabilityDay): AvailabilityDay[] {
  const others = days.filter((item) => item.date !== day.date);
  if (day.slots.length === 0) return others;
  return [...others, day].sort((a, b) => a.date.localeCompare(b.date));
}

function defaultDateFor(month: Date): string {
  const today = todayKey();
  return getMonthKey(month) === today.slice(0, 7) ? today : `${getMonthKey(month)}-01`;
}

export function AgendaScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();

  const [doctorId, setDoctorId] = useState<number | null>(null);
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [period, setPeriod] = useState<AvailabilityPeriod>("morning");
  const [busyTime, setBusyTime] = useState<string | null>(null);
  const [savingShift, setSavingShift] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const doctorsLoad = useLoad(listDoctors, [], { onFocus: true });
  const doctors = (doctorsLoad.data ?? []).filter((doctor) => doctor.active);
  const selectedDoctorId = doctors.some((d) => d.id === doctorId) ? doctorId : (doctors[0]?.id ?? null);
  const monthKey = getMonthKey(month);

  // Recarrega ao focar a aba para refletir reservas feitas por pacientes.
  const agenda = useLoad(
    async () => (selectedDoctorId === null ? null : getClinicAgenda(selectedDoctorId, monthKey)),
    [selectedDoctorId, monthKey],
    { onFocus: true },
  );

  // O banner some sozinho depois de 4 segundos.
  useEffect(() => {
    if (!banner) return;
    const timeout = setTimeout(() => setBanner(null), 4000);
    return () => clearTimeout(timeout);
  }, [banner]);

  // Enquanto troca de médico ou mês, os dados anteriores não são exibidos.
  const agendaData =
    agenda.data && agenda.data.doctorId === selectedDoctorId && agenda.data.month === monthKey ? agenda.data : null;
  const days = agendaData?.days ?? [];
  const daySlots = days.find((day) => day.date === selectedDate)?.slots ?? [];
  const shift = getShift(period);
  const pastDate = isPastDate(selectedDate);

  function changeMonth(newMonth: Date) {
    setMonth(newMonth);
    setSelectedDate(defaultDateFor(newMonth));
  }

  function applyDay(day: AvailabilityDay) {
    agenda.setData((current) => (current ? { ...current, days: mergeDay(current.days, day) } : current));
  }

  async function toggleSlot(cell: SlotCell) {
    if (selectedDoctorId === null) return;

    // Regra: horário reservado por paciente não pode ser removido.
    if (cell.slot?.status === "unavailable") {
      Alert.alert("Horário reservado", `O horário das ${cell.time} já foi reservado por um paciente.`);
      return;
    }
    if (!cell.slot && cell.past) {
      Alert.alert("Horário encerrado", "Não é possível cadastrar horários no passado.");
      return;
    }

    setBusyTime(cell.time);
    try {
      applyDay(
        cell.slot
          ? await removeSlot(cell.slot.id)
          : await addSlots(selectedDoctorId, selectedDate, [cell.time]),
      );
    } catch (e) {
      Alert.alert("Não foi possível atualizar o horário", getRequestErrorMessage(e));
      agenda.reload();
    } finally {
      setBusyTime(null);
    }
  }

  async function fillShift() {
    if (selectedDoctorId === null) return;

    const registered = new Set(daySlots.map((slot) => slot.startsAt));
    const times = getShiftSlotTimes(period).filter(
      (time) => !registered.has(time) && !isPastTime(selectedDate, time),
    );
    if (times.length === 0) {
      Alert.alert("Nada a cadastrar", `Todos os horários disponíveis da ${shift.label.toLowerCase()} já estão cadastrados.`);
      return;
    }

    setSavingShift(true);
    try {
      applyDay(await addSlots(selectedDoctorId, selectedDate, times));
      setBanner(`${times.length} horário(s) cadastrado(s) no turno da ${shift.label.toLowerCase()}.`);
    } catch (e) {
      Alert.alert("Não foi possível cadastrar o turno", getRequestErrorMessage(e));
    } finally {
      setSavingShift(false);
    }
  }

  async function clearFreeSlots() {
    if (selectedDoctorId === null) return;

    setSavingShift(true);
    try {
      applyDay(await clearShift(selectedDoctorId, selectedDate, period));
      setBanner(`Horários livres da ${shift.label.toLowerCase()} removidos.`);
    } catch (e) {
      Alert.alert("Não foi possível remover os horários", getRequestErrorMessage(e));
    } finally {
      setSavingShift(false);
    }
  }

  function openShiftActions() {
    Alert.alert(`Turno da ${shift.label.toLowerCase()}`, `${formatDayHeader(selectedDate)} · ${shift.start} – ${shift.end}`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Remover livres", style: "destructive", onPress: clearFreeSlots },
      { text: "Cadastrar todos", onPress: fillShift },
    ]);
  }

  function renderAgenda() {
    if (doctorsLoad.loading) return <Loading />;
    if (doctorsLoad.error) return <ErrorBox message={doctorsLoad.error} onRetry={doctorsLoad.reload} />;

    if (doctors.length === 0) {
      return (
        <View className="mb-4 items-center rounded-2xl border border-slate-200 bg-white px-4 py-8">
          <Ionicons name="people-outline" size={32} color="#94A3B8" />
          <Text className="mb-4 mt-2 text-center text-sm text-slate-500">
            Cadastre um médico ativo para montar a agenda de horários.
          </Text>
          <Button
            label="Cadastrar médico"
            variant="secondary"
            className="w-full"
            onPress={() => navigation.getParent()?.navigate("CadastroMedico")}
          />
        </View>
      );
    }

    return (
      <>
        <DoctorSelector
          doctors={doctors}
          selectedId={selectedDoctorId}
          onSelect={setDoctorId}
          onSeeAll={() => navigation.navigate("Médicos")}
        />

        {agenda.error ? (
          <ErrorBox message={agenda.error} onRetry={agenda.reload} />
        ) : !agendaData ? (
          <Loading label="Carregando agenda..." />
        ) : (
          <>
            <View className="mb-4 rounded-2xl border border-slate-200 bg-white p-4">
              <View className="mb-3 flex-row items-center justify-between">
                <Text className="flex-1 pr-2 text-base font-bold text-slate-800">
                  Turnos — {formatDayHeader(selectedDate)}
                </Text>
                {pastDate ? null : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Ações do turno da ${shift.label.toLowerCase()}`}
                    disabled={savingShift}
                    onPress={openShiftActions}
                    className="h-8 flex-row items-center rounded-lg bg-blue-50 px-3"
                  >
                    <Ionicons name="options-outline" size={14} color="#2F80ED" />
                    <Text className="ml-1 text-xs font-bold text-[#2F80ED]">
                      {savingShift ? "Salvando..." : "Turno"}
                    </Text>
                  </Pressable>
                )}
              </View>

              {SHIFTS.map((item) => (
                <ShiftCard
                  key={item.period}
                  shift={item}
                  summary={getShiftSummary(daySlots, item.period)}
                  selected={item.period === period}
                  onPress={() => setPeriod(item.period)}
                />
              ))}

              {pastDate ? (
                <View className="flex-row items-center rounded-xl bg-slate-50 px-3 py-2">
                  <Ionicons name="information-circle-outline" size={16} color="#64748B" />
                  <Text className="ml-2 flex-1 text-xs text-slate-500">
                    Datas passadas ficam disponíveis apenas para consulta.
                  </Text>
                </View>
              ) : null}
            </View>

            <ShiftSlotsGrid
              shift={shift}
              cells={getSlotCells(daySlots, period, selectedDate)}
              busyTime={busyTime}
              disabled={savingShift || busyTime !== null}
              onPressCell={toggleSlot}
            />
          </>
        )}
      </>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={[]}>
      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingTop: 16, paddingBottom: 24 }}>
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="flex-1 pr-3 text-xl font-bold text-slate-800">Agenda Operacional</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate("Consultas")}
            className="items-center justify-center rounded-xl bg-[#2F80ED] px-4 py-3"
          >
            <Text className="text-sm font-bold text-white">Consultas</Text>
          </Pressable>
        </View>

        {banner ? <SuccessBanner message={banner} onClose={() => setBanner(null)} /> : null}

        <AgendaCalendar
          month={month}
          selectedDate={selectedDate}
          days={days}
          onChangeMonth={changeMonth}
          onSelectDate={setSelectedDate}
        />

        {renderAgenda()}
      </ScrollView>
    </SafeAreaView>
  );
}
