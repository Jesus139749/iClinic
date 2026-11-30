import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, type NavigationProp, type ParamListBase } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ErrorBox, Loading, SuccessBanner } from "../../../components/Feedback";
import { SelectModal } from "../../../components/SelectModal";
import { useLoad } from "../../../hooks/useLoad";
import { getRequestErrorMessage } from "../../../services/apiClient";
import {
  cancelAppointment,
  confirmAppointment,
  listClinicAppointments,
  type ClinicAppointment,
} from "../../../services/appointmentService";
import { listDoctors, listSpecialties } from "../../../services/doctorService";
import { addDays, formatShortDate, todayKey } from "../../../utils/calendar";
import { AppointmentCard } from "./components/AppointmentCard";
import { DaySwitcher } from "./components/DaySwitcher";
import { StatusChips } from "./components/StatusChips";
import type { AppointmentFilters } from "./interfaces/AppointmentFilters";
import type { AppointmentsRoute } from "./interfaces/AppointmentsRoute";
import type { StatusCounts } from "./interfaces/StatusCounts";

const NO_FILTERS: AppointmentFilters = { doctorId: null, specialty: null, status: "all" };

function formatDayLabel(date: string): string {
  const today = todayKey();
  if (date === today) return "Hoje";
  if (date === addDays(today, 1)) return "Amanhã";
  if (date === addDays(today, -1)) return "Ontem";
  return `${date.slice(8, 10)}/${date.slice(5, 7)}`;
}

/** Aplica os filtros de médico e especialidade (o de status é aplicado à parte, para as contagens). */
function filterByDoctorAndSpecialty(
  appointments: ClinicAppointment[],
  { doctorId, specialty }: AppointmentFilters,
): ClinicAppointment[] {
  return appointments.filter(
    (appointment) =>
      (doctorId === null || appointment.doctor.id === doctorId) &&
      (specialty === null || appointment.specialty === specialty),
  );
}

function countByStatus(appointments: ClinicAppointment[]): StatusCounts {
  return {
    all: appointments.length,
    pending: appointments.filter((a) => a.status === "pending").length,
    confirmed: appointments.filter((a) => a.status === "confirmed").length,
  };
}

export function ConsultasScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const incomingMessage = useRoute<AppointmentsRoute>().params?.message;
  const [date, setDate] = useState(todayKey);
  const [filters, setFilters] = useState<AppointmentFilters>(NO_FILTERS);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  // Recarrega ao focar a aba para mostrar reservas novas dos pacientes.
  const appointmentsLoad = useLoad(() => listClinicAppointments(date), [date], { onFocus: true });
  const optionsLoad = useLoad(
    async () => {
      const [doctors, specialties] = await Promise.all([listDoctors(), listSpecialties()]);
      return { doctors, specialties };
    },
    [],
    { onFocus: true },
  );

  // Mensagem de sucesso enviada pela tela de detalhes.
  useEffect(() => {
    if (!incomingMessage) return;
    setBanner(incomingMessage);
    navigation.setParams({ message: undefined });
  }, [incomingMessage, navigation]);

  // O banner some sozinho depois de 4 segundos.
  useEffect(() => {
    if (!banner) return;
    const timeout = setTimeout(() => setBanner(null), 4000);
    return () => clearTimeout(timeout);
  }, [banner]);

  const appointments = appointmentsLoad.data ?? [];
  const filtered = filterByDoctorAndSpecialty(appointments, filters);
  const visible = filtered.filter((a) => filters.status === "all" || a.status === filters.status);
  const hasFilters = filters.doctorId !== null || filters.specialty !== null || filters.status !== "all";

  const doctorOptions = (optionsLoad.data?.doctors ?? []).map((doctor) => ({ label: doctor.name, value: doctor.id }));
  const specialtyOptions = (optionsLoad.data?.specialties ?? []).map((s) => ({ label: s.name, value: s.name }));

  // Ao trocar de dia, a lista anterior some até a nova carregar.
  function changeDay(newDate: string) {
    setDate(newDate);
    appointmentsLoad.setData(null);
  }

  async function confirm(appointment: ClinicAppointment) {
    setBusyId(appointment.id);
    try {
      const updated = await confirmAppointment(appointment.id);
      appointmentsLoad.setData((current) => current?.map((a) => (a.id === updated.id ? updated : a)) ?? current);
      setBanner(`Consulta de ${updated.patient.name} confirmada.`);
    } catch (e) {
      Alert.alert("Não foi possível confirmar", getRequestErrorMessage(e));
      appointmentsLoad.reload();
    } finally {
      setBusyId(null);
    }
  }

  function cancel(appointment: ClinicAppointment) {
    Alert.alert(
      "Cancelar consulta",
      `Cancelar a consulta de ${appointment.patient.name} às ${appointment.startsAt}? O horário volta a ficar disponível na agenda.`,
      [
        { text: "Voltar", style: "cancel" },
        {
          text: "Cancelar consulta",
          style: "destructive",
          onPress: async () => {
            setBusyId(appointment.id);
            try {
              await cancelAppointment(appointment.id);
              appointmentsLoad.setData((current) => current?.filter((a) => a.id !== appointment.id) ?? current);
              setBanner(`Consulta de ${appointment.patient.name} cancelada.`);
            } catch (e) {
              Alert.alert("Não foi possível cancelar", getRequestErrorMessage(e));
              appointmentsLoad.reload();
            } finally {
              setBusyId(null);
            }
          },
        },
      ],
    );
  }

  function renderList() {
    if (appointmentsLoad.error) {
      return <ErrorBox message={appointmentsLoad.error} onRetry={appointmentsLoad.reload} />;
    }
    if (appointmentsLoad.data === null) return <Loading label="Carregando consultas..." />;

    if (visible.length === 0) {
      return (
        <View className="items-center rounded-2xl border border-slate-200 bg-white px-4 py-8">
          <Ionicons name="calendar-outline" size={32} color="#94A3B8" />
          <Text className="mt-2 text-center text-sm text-slate-500">
            {appointments.length === 0
              ? "Nenhuma consulta agendada para este dia."
              : "Nenhuma consulta encontrada com os filtros atuais."}
          </Text>
        </View>
      );
    }

    return visible.map((appointment) => (
      <AppointmentCard
        key={appointment.id}
        appointment={appointment}
        busy={busyId === appointment.id}
        onPress={() => navigation.getParent()?.navigate("DetalhesConsulta", { appointmentId: appointment.id })}
        onConfirm={() => confirm(appointment)}
        onCancel={() => cancel(appointment)}
      />
    ));
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={[]}>
      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingTop: 16, paddingBottom: 24 }}>
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="flex-1 pr-3 text-xl font-bold text-slate-800">Consultas do Dia</Text>
          <Text className="text-xs font-bold text-[#2F80ED]">{formatShortDate(date)}</Text>
        </View>

        <View className="mb-3 flex-row gap-3">
          <DaySwitcher
            label={formatDayLabel(date)}
            onPrevious={() => changeDay(addDays(date, -1))}
            onNext={() => changeDay(addDays(date, 1))}
            onToday={() => changeDay(todayKey())}
          />
          <SelectModal
            icon="person"
            placeholder="Médico"
            title="Filtrar por médico"
            options={doctorOptions}
            value={filters.doctorId}
            onChange={(doctorId) => setFilters({ ...filters, doctorId })}
          />
        </View>

        <View className="mb-4 flex-row gap-3">
          <SelectModal
            icon="medkit"
            placeholder="Especialidade"
            title="Filtrar por especialidade"
            options={specialtyOptions}
            value={filters.specialty}
            onChange={(specialty) => setFilters({ ...filters, specialty })}
            clearLabel="Todas"
          />
          <Pressable
            accessibilityRole="button"
            disabled={!hasFilters}
            onPress={() => setFilters(NO_FILTERS)}
            className={`h-11 flex-1 flex-row items-center justify-center rounded-xl border border-slate-200 bg-white ${
              hasFilters ? "" : "opacity-50"
            }`}
          >
            <Ionicons name="funnel-outline" size={14} color="#2F80ED" />
            <Text className="ml-1.5 text-sm font-semibold text-slate-600">Limpar filtros</Text>
          </Pressable>
        </View>

        <StatusChips
          value={filters.status}
          counts={countByStatus(filtered)}
          onChange={(status) => setFilters({ ...filters, status })}
        />

        {banner ? <SuccessBanner message={banner} onClose={() => setBanner(null)} /> : null}

        {renderList()}
      </ScrollView>
    </SafeAreaView>
  );
}
