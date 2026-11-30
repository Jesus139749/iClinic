import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MOCK_PATIENT_APPOINTMENTS } from "./data/mockPatientAppointments";
import type { PatientAppointment } from "./interfaces/PatientAppointment";

const statusStyles = {
  confirmed: { label: "Confirmada", badge: "bg-green-50", text: "text-green-700" },
  pending: { label: "Pendente", badge: "bg-amber-50", text: "text-amber-700" },
  cancelled: { label: "Cancelada", badge: "bg-red-50", text: "text-red-600" },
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
  const status = statusStyles[appointment.status].label;
  Alert.alert(
    "Detalhes da consulta",
    `${appointment.doctorName}\n${appointment.specialty}\n${formatAppointmentDate(appointment.date)} às ${appointment.time}\nStatus: ${status}`,
  );
}

export default function ConsultasScreen() {
  const [appointments, setAppointments] = useState(MOCK_PATIENT_APPOINTMENTS);

  function cancelAppointment(appointment: PatientAppointment) {
    Alert.alert(
      "Cancelar consulta",
      `Deseja cancelar a consulta com ${appointment.doctorName}?`,
      [
        { text: "Manter consulta", style: "cancel" },
        {
          text: "Cancelar consulta",
          style: "destructive",
          onPress: () =>
            setAppointments((current) =>
              current.map((item) =>
                item.id === appointment.id ? { ...item, status: "cancelled" } : item,
              ),
            ),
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

        {appointments.length > 0 ? (
          appointments.map((appointment) => {
            const status = statusStyles[appointment.status];

            return (
              <View
                key={appointment.id}
                className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <View className="flex-row items-start justify-between">
                  <Text className="mr-3 flex-1 text-base font-bold text-slate-800">
                    {appointment.doctorName}
                  </Text>
                  <View className={`rounded-full px-2.5 py-1 ${status.badge}`}>
                    <Text className={`text-xs font-bold ${status.text}`}>{status.label}</Text>
                  </View>
                </View>

                <View className="mt-3 gap-2">
                  <View className="flex-row items-center">
                    <Ionicons name="medkit-outline" size={16} color="#64748B" />
                    <Text className="ml-2 text-sm text-slate-600">{appointment.specialty}</Text>
                  </View>
                  <View className="flex-row items-center">
                    <Ionicons name="calendar-outline" size={16} color="#64748B" />
                    <Text className="ml-2 text-sm capitalize text-slate-600">
                      {formatAppointmentDate(appointment.date)}
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Ionicons name="time-outline" size={16} color="#64748B" />
                    <Text className="ml-2 text-sm text-slate-600">{appointment.time}</Text>
                  </View>
                </View>

                <View className="mt-4 flex-row gap-2">
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => showAppointmentDetails(appointment)}
                    className="h-10 flex-1 items-center justify-center rounded-xl border border-[#2F80ED] bg-white"
                  >
                    <Text className="text-sm font-bold text-[#2F80ED]">Ver Detalhes</Text>
                  </Pressable>
                  {appointment.status !== "cancelled" ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => cancelAppointment(appointment)}
                      className="h-10 flex-1 items-center justify-center rounded-xl bg-red-50"
                    >
                      <Text className="text-sm font-bold text-red-600">Cancelar</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            );
          })
        ) : (
          <View className="items-center rounded-2xl border border-slate-200 bg-white px-5 py-10">
            <Text className="text-center text-sm font-semibold text-slate-600">
              Nenhuma consulta agendada.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
