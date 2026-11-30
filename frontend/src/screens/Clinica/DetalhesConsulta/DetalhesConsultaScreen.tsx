import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, type NavigationProp, type ParamListBase } from "@react-navigation/native";
import { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../../components/Button";
import { ErrorBox, Loading } from "../../../components/Feedback";
import { useLoad } from "../../../hooks/useLoad";
import { getRequestErrorMessage } from "../../../services/apiClient";
import {
  cancelAppointment,
  confirmAppointment,
  getClinicAppointment,
  type ClinicAppointment,
} from "../../../services/appointmentService";
import { formatLongDate } from "../../../utils/calendar";
import { APPOINTMENT_STATUS_STYLE } from "../Consultas/appointmentStatus";
import { InfoRow } from "./components/InfoRow";
import { PersonRow } from "./components/PersonRow";
import type { AppointmentDetailsRoute } from "./interfaces/AppointmentDetailsRoute";

export function DetalhesConsultaScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { appointmentId } = useRoute<AppointmentDetailsRoute>().params;
  const [action, setAction] = useState<"confirm" | "cancel" | null>(null);

  const { data: appointment, error, reload } = useLoad(() => getClinicAppointment(appointmentId), [appointmentId]);

  function backToList(message: string) {
    navigation.navigate("DashboardClinica", { screen: "Consultas", params: { message } });
  }

  async function confirm(current: ClinicAppointment) {
    setAction("confirm");
    try {
      const updated = await confirmAppointment(current.id);
      backToList(`Consulta de ${updated.patient.name} confirmada.`);
    } catch (e) {
      Alert.alert("Não foi possível confirmar", getRequestErrorMessage(e));
      reload();
    } finally {
      setAction(null);
    }
  }

  function cancel(current: ClinicAppointment) {
    Alert.alert(
      "Cancelar consulta",
      `Cancelar a consulta de ${current.patient.name} às ${current.startsAt}? O horário volta a ficar disponível na agenda.`,
      [
        { text: "Voltar", style: "cancel" },
        {
          text: "Cancelar consulta",
          style: "destructive",
          onPress: async () => {
            setAction("cancel");
            try {
              await cancelAppointment(current.id);
              backToList(`Consulta de ${current.patient.name} cancelada.`);
            } catch (e) {
              Alert.alert("Não foi possível cancelar", getRequestErrorMessage(e));
              reload();
            } finally {
              setAction(null);
            }
          },
        },
      ],
    );
  }

  function renderContent() {
    if (error) return <ErrorBox message={error} onRetry={reload} />;
    if (!appointment) return <Loading label="Carregando consulta..." />;

    const status = APPOINTMENT_STATUS_STYLE[appointment.status];
    const patientDetails = [appointment.patient.email];
    if (appointment.patient.phone) patientDetails.push(`Tel: ${appointment.patient.phone}`);

    return (
      <>
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="flex-1 pr-3 text-xl font-bold text-slate-800">Detalhes da Consulta</Text>
          <View className={`rounded-full px-3 py-1.5 ${status.badge}`}>
            <Text className={`text-xs font-bold ${status.text}`}>{status.label}</Text>
          </View>
        </View>

        <View className="mb-4 rounded-2xl border border-slate-200 bg-white p-4">
          <PersonRow icon="person-outline" name={appointment.patient.name} details={patientDetails} />
          <View className="my-4 h-px bg-slate-200" />
          <PersonRow
            icon="medkit-outline"
            name={appointment.doctor.name}
            highlight={appointment.specialty}
            details={[`CRM: ${appointment.doctor.crm}`]}
          />
        </View>

        <View className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 pt-3">
          <Text className="text-base font-bold text-slate-800">Informações do Agendamento</Text>
          <InfoRow icon="calendar-outline" label="Data" value={formatLongDate(appointment.date)} />
          <InfoRow icon="time-outline" label="Horário" value={`${appointment.startsAt} — Duração: 30 min`} />
        </View>

        {/* Regra: só consultas pendentes podem ser confirmadas ou canceladas. */}
        {appointment.status === "pending" ? (
          <View className="gap-3">
            <Button
              label="Confirmar Consulta"
              variant="success"
              loading={action === "confirm"}
              disabled={action !== null}
              onPress={() => confirm(appointment)}
            />
            <Button
              label="Cancelar"
              variant="danger"
              className="border border-red-400"
              loading={action === "cancel"}
              disabled={action !== null}
              onPress={() => cancel(appointment)}
            />
          </View>
        ) : (
          <View className="flex-row items-center rounded-xl bg-green-50 px-4 py-3">
            <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
            <Text className="ml-2 flex-1 text-sm text-green-700">Consulta confirmada.</Text>
          </View>
        )}
      </>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={["bottom"]}>
      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingTop: 16, paddingBottom: 24 }}>
        {renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
}
