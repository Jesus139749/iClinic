import { Ionicons } from "@expo/vector-icons";
import { useLoad } from "../../../hooks/useLoad";
import { ErrorBox, Loading } from "../../../components/Feedback";
import { listMyAppointments, type PatientAppointment } from "../../../services/patientAppointmentService";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const statusStyles = {
  confirmed: { label: "Confirmada", badge: "bg-green-50", text: "text-green-700" },
  pending: { label: "Pendente", badge: "bg-amber-50", text: "text-amber-700" },
} as const;

function formatAppointmentDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function showAppointmentDetails(appointment: PatientAppointment) {
  Alert.alert(
    "Detalhes da consulta",
    `${appointment.doctor.name}\n${appointment.specialty ?? "Especialidade não informada"}\n${appointment.clinic.name}\n${formatAppointmentDate(appointment.date)}\n${appointment.startsAt} às ${appointment.endsAt}\nStatus: ${statusStyles[appointment.status].label}`,
  );
}

export default function ConsultasScreen() {
  const { data: appointments, loading, error, reload } = useLoad(
    listMyAppointments,
    [],
    { onFocus: true },
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={[]}>
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 24, paddingTop: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="mb-5 text-2xl font-bold text-slate-800">Minhas Consultas</Text>

        {loading && appointments === null ? (
          <Loading label="Carregando consultas..." />
        ) : null}
        {error ? <ErrorBox message={error} onRetry={reload} /> : null}

        {!loading && !error && appointments?.length === 0 ? (
          <View className="items-center rounded-2xl border border-slate-200 bg-white px-5 py-10">
            <Ionicons name="calendar-outline" size={34} color="#94A3B8" />
            <Text className="mt-3 text-center text-sm font-semibold text-slate-600">
              Nenhuma consulta agendada.
            </Text>
          </View>
        ) : null}

        {appointments?.map((appointment) => {
          const status = statusStyles[appointment.status];

          return (
            <View
              key={appointment.id}
              className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <View className="flex-row items-start justify-between">
                <Text className="mr-3 flex-1 text-base font-bold text-slate-800">
                  {appointment.doctor.name}
                </Text>
                <View className={`rounded-full px-2.5 py-1 ${status.badge}`}>
                  <Text className={`text-xs font-bold ${status.text}`}>{status.label}</Text>
                </View>
              </View>

              <View className="mt-3 gap-2">
                <View className="flex-row items-center">
                  <Ionicons name="business-outline" size={16} color="#64748B" />
                  <Text className="ml-2 text-sm text-slate-600">{appointment.clinic.name}</Text>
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
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
