import { Ionicons } from "@expo/vector-icons";
import type { NavigationProp } from "@react-navigation/native";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ErrorBox, Loading } from "../../../components/Feedback";
import { useLoad } from "../../../hooks/useLoad";
import type { RootStackParamList } from "../../../routes/navigationTypes";
import {
  getHiddenPatientAppointmentIds,
  addHiddenPatientAppointmentId,
} from "../../../services/hiddenPatientAppointmentsStorage";
import { getRequestErrorMessage } from "../../../services/apiClient";
import {
  listMyAppointments,
  type PatientAppointment,
} from "../../../services/patientAppointmentService";

const statusLabels = {
  confirmed: "Confirmada",
  pending: "Pendente",
} as const;

function formatAppointmentDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function isFutureAppointment(appointment: PatientAppointment): boolean {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "00";
  const today = `${value("year")}-${value("month")}-${value("day")}`;
  const currentTime = `${value("hour")}:${value("minute")}`;

  return (
    appointment.date > today ||
    (appointment.date === today && appointment.startsAt > currentTime)
  );
}

function showAppointmentDetails(appointment: PatientAppointment) {
  Alert.alert(
    "Detalhes da consulta",
    `${appointment.doctor.name}\n${appointment.specialty ?? "Especialidade não informada"}\n${appointment.clinic.name}\n${formatAppointmentDate(appointment.date)}\n${appointment.startsAt} às ${appointment.endsAt}\nStatus: ${statusLabels[appointment.status]}`,
  );
}

export default function ConsultasScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [removingId, setRemovingId] = useState<number | null>(null);
  const {
    data: appointmentPage,
    setData,
    loading,
    error,
    reload,
  } = useLoad(
    async () => {
      const [appointments, hiddenAppointmentIds] = await Promise.all([
        listMyAppointments(),
        getHiddenPatientAppointmentIds(),
      ]);
      return { appointments, hiddenAppointmentIds };
    },
    [],
    { onFocus: true },
  );

  const visibleAppointments =
    appointmentPage?.appointments.filter(
      (appointment) => !appointmentPage.hiddenAppointmentIds.includes(appointment.id),
    ) ?? [];

  function reschedule(appointment: PatientAppointment) {
    if (appointment.specialtyId === null || appointment.specialty === null) {
      Alert.alert(
        "Não é possível remarcar",
        "Esta consulta não tem uma especialidade vinculada para selecionar horários.",
      );
      return;
    }

    navigation.navigate("Agendamento", {
      screen: "SeleccionarHorario",
      params: {
        clinicId: appointment.clinicId,
        doctorId: appointment.doctor.id,
        specialtyId: appointment.specialtyId,
        specialty: appointment.specialty,
        rescheduleAppointmentId: appointment.id,
      },
    });
  }

  async function removeFromList(appointment: PatientAppointment) {
    setRemovingId(appointment.id);
    try {
      const hiddenAppointmentIds = await addHiddenPatientAppointmentId(appointment.id);
      setData((current) =>
        current ? { ...current, hiddenAppointmentIds } : current,
      );
    } catch (e) {
      Alert.alert("Não foi possível remover da lista", getRequestErrorMessage(e));
    } finally {
      setRemovingId(null);
    }
  }

  function confirmRemoveFromList(appointment: PatientAppointment) {
    Alert.alert(
      "Remover da lista",
      `Ocultar a consulta com ${appointment.doctor.name}? Ela não será cancelada nem alterada no agendamento.`,
      [
        { text: "Manter", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: () => void removeFromList(appointment),
        },
      ],
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={[]}>
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 24, paddingTop: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="mb-5 text-2xl font-bold text-slate-800">Minhas Consultas</Text>

        {loading && appointmentPage === null ? (
          <Loading label="Carregando consultas..." />
        ) : null}
        {error ? <ErrorBox message={error} onRetry={reload} /> : null}

        {!loading && !error && visibleAppointments.length === 0 ? (
          <View className="items-center rounded-2xl border border-slate-200 bg-white px-5 py-10">
            <Ionicons name="calendar-outline" size={34} color="#94A3B8" />
            <Text className="mt-3 text-center text-sm font-semibold text-slate-600">
              Nenhuma consulta na lista.
            </Text>
          </View>
        ) : null}

        {visibleAppointments.map((appointment) => {
          const canReschedule =
            isFutureAppointment(appointment) &&
            appointment.specialtyId !== null &&
            appointment.specialty !== null;

          return (
            <View
              key={appointment.id}
              className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <Text className="text-base font-bold text-slate-800">
                {appointment.doctor.name}
              </Text>

              <View className="mt-3 gap-2">
                <View className="flex-row items-center">
                  <Ionicons name="business-outline" size={16} color="#64748B" />
                  <Text className="ml-2 text-sm text-slate-600">
                    {appointment.clinic.name}
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <Ionicons name="medkit-outline" size={16} color="#64748B" />
                  <Text className="ml-2 text-sm text-slate-600">
                    {appointment.specialty ?? "Especialidade não informada"}
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <Ionicons name="calendar-outline" size={16} color="#64748B" />
                  <Text className="ml-2 text-sm capitalize text-slate-600">
                    {formatAppointmentDate(appointment.date)}
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <Ionicons name="time-outline" size={16} color="#64748B" />
                  <Text className="ml-2 text-sm text-slate-600">
                    {appointment.startsAt} às {appointment.endsAt}
                  </Text>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => showAppointmentDetails(appointment)}
                className="mt-4 h-10 items-center justify-center rounded-xl border border-[#2F80ED] bg-white"
              >
                <Text className="text-sm font-bold text-[#2F80ED]">Ver Detalhes</Text>
              </Pressable>

              <View className="mt-2 flex-row gap-2">
                {canReschedule ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => reschedule(appointment)}
                    className="h-10 flex-1 items-center justify-center rounded-xl bg-[#2F80ED]"
                  >
                    <Text className="text-sm font-bold text-white">Remarcar</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  disabled={removingId !== null}
                  onPress={() => confirmRemoveFromList(appointment)}
                  className={`h-10 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 ${
                    removingId !== null ? "opacity-50" : ""
                  }`}
                >
                  <Text className="text-sm font-bold text-slate-600">
                    {removingId === appointment.id ? "Removendo..." : "Remover da lista"}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
