import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { Alert, Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../../../components/Button";
import { ErrorBox } from "../../../../components/Feedback";
import {
  ApiError,
  getRequestErrorMessage,
} from "../../../../services/apiClient";
import { bookAppointment } from "../../../../services/appointmentAvailabilityService";
import { reschedulePatientAppointment } from "../../../../services/patientAppointmentService";
import { formatDate } from "../../../../utils/calendar";
import type { ReviewAppointmentProps } from "./interfaces/ReviewAppointmentProps";

function isValidSlotId(slotId: number): boolean {
  return Number.isInteger(slotId) && slotId > 0;
}

function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const [year, month, day] = date.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

function ReviewCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ComponentProps<typeof Ionicons>["name"];
  children: ReactNode;
}) {
  return (
    <View className="mb-3 rounded-2xl border border-slate-100 bg-white p-4">
      <View className="mb-3 flex-row items-center">
        <Ionicons name={icon} size={19} color="#2F80ED" />
        <Text className="ml-2 text-sm font-bold text-slate-800">{title}</Text>
      </View>
      {children}
    </View>
  );
}

export default function RevisarAgendamentoScreen({
  route,
  navigation,
}: ReviewAppointmentProps) {
  const {
    clinicId,
    clinicName,
    clinicAddress,
    doctorId,
    doctorName,
    doctorImage,
    specialtyId,
    specialty,
    slotId,
    appointmentDate,
    startsAt,
    endsAt,
    rescheduleAppointmentId,
  } = route.params;
  const isRescheduling = rescheduleAppointmentId !== undefined;
  const [confirming, setConfirming] = useState(false);
  const confirmationInProgress = useRef(false);
  const hasValidSelection =
    isValidSlotId(clinicId) &&
    isValidSlotId(doctorId) &&
    isValidSlotId(specialtyId) &&
    isValidSlotId(slotId) &&
    (rescheduleAppointmentId === undefined ||
      isValidSlotId(rescheduleAppointmentId)) &&
    isValidDate(appointmentDate) &&
    Boolean(
      typeof clinicName === "string" &&
      clinicName.trim() &&
      typeof clinicAddress === "string" &&
      clinicAddress.trim() &&
      typeof doctorName === "string" &&
      doctorName.trim() &&
      typeof specialty === "string" &&
      specialty.trim(),
    ) &&
    /^\d{2}:\d{2}$/.test(startsAt) &&
    /^\d{2}:\d{2}$/.test(endsAt);

  async function handleConfirm() {
    if (
      !hasValidSelection ||
      !isValidSlotId(slotId) ||
      confirmationInProgress.current
    )
      return;

    confirmationInProgress.current = true;
    setConfirming(true);
    try {
      const appointment = isRescheduling
        ? await reschedulePatientAppointment(
            rescheduleAppointmentId,
            slotId,
            specialtyId,
          )
        : await bookAppointment(slotId, specialtyId);
      const doctorName =
        "doctor" in appointment ? appointment.doctor.name : appointment.doctorName;
      Alert.alert(
        isRescheduling
          ? "Consulta remarcada"
          : appointment.status === "confirmed"
            ? "Agendamento confirmado"
            : "Agendamento realizado",
        `${doctorName}\n${formatDate(appointment.date)}, das ${appointment.startsAt} às ${appointment.endsAt}.${
          appointment.status === "pending" ? "\nAguardando confirmação da clínica." : ""
        }`,
        [{ text: "OK", onPress: () => navigation.getParent()?.goBack() }],
      );
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        Alert.alert(
          "Horário não disponível",
          isRescheduling
            ? "Este horário não está mais disponível. Sua consulta original continua agendada."
            : "Este horário não está mais disponível. Outro paciente pode tê-lo reservado. Volte à seleção para escolher outro horário.",
          [
            {
              text: "Voltar e escolher outro",
              onPress: () => navigation.goBack(),
            },
          ],
        );
      } else {
        Alert.alert(
          "Não foi possível confirmar",
          getRequestErrorMessage(error),
          [
            { text: "Tentar novamente", onPress: () => void handleConfirm() },
            {
              text: "Voltar e editar",
              style: "cancel",
              onPress: () => navigation.goBack(),
            },
          ],
        );
      }
    } finally {
      confirmationInProgress.current = false;
      setConfirming(false);
    }
  }

  if (!hasValidSelection) {
    return (
      <SafeAreaView className="flex-1 justify-center bg-[#F5F9FE] px-5">
        <ErrorBox message="A seleção do horário está incompleta ou inválida. Volte e escolha um horário disponível." />
        <Button
          label="Voltar e editar"
          variant="outline"
          onPress={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#F5F9FE]" edges={["bottom"]}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="px-5 pb-6"
      >
        <Text className="mb-2 mt-3 text-2xl font-extrabold text-slate-800">
          {isRescheduling ? "Revisão da Remarcação" : "Revisão do Agendamento"}
        </Text>
        <Text className="mb-5 text-sm leading-5 text-slate-500">
          Confira os dados antes de confirmar sua consulta.
        </Text>

        <ReviewCard title="Clínica" icon="business-outline">
          <Text className="text-base font-bold text-slate-800">
            {clinicName}
          </Text>
          <Text className="mt-1 text-sm leading-5 text-slate-500">
            {clinicAddress}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate("DetalhesClinica", { clinicId })}
            className="mt-3 self-start"
          >
            <Text className="text-sm font-bold text-[#2F80ED]">
              Visualizar detalhes
            </Text>
          </Pressable>
        </ReviewCard>

        <ReviewCard title="Especialidade" icon="medkit-outline">
          <Text className="text-sm font-semibold text-slate-700">
            {specialty}
          </Text>
        </ReviewCard>

        <ReviewCard title="Médico" icon="person-outline">
          <View className="flex-row items-center">
            {doctorImage ? (
              <Image
                source={{ uri: doctorImage }}
                className="h-14 w-14 rounded-full bg-blue-50"
                resizeMode="cover"
                accessibilityLabel={`Foto de ${doctorName}`}
              />
            ) : (
              <View className="h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                <Ionicons name="person-outline" size={27} color="#438BFF" />
              </View>
            )}
            <View className="ml-3 flex-1">
              <Text className="text-sm font-bold text-slate-800">
                {doctorName}
              </Text>
              <Text className="mt-1 text-xs text-blue-600">{specialty}</Text>
            </View>
          </View>
        </ReviewCard>

        <ReviewCard title="Data e horário" icon="calendar-outline">
          <Text className="text-sm font-semibold text-slate-700">
            {formatDate(appointmentDate)}
          </Text>
          <Text className="mt-1 text-sm text-slate-500">
            Das {startsAt} às {endsAt}
          </Text>
        </ReviewCard>

        <View className="mb-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4">
          <View className="mb-3 flex-row items-center">
            <Ionicons name="alert-circle-outline" size={20} color="#B45309" />
            <Text className="ml-2 text-base font-bold text-amber-900">
              Informações Importantes
            </Text>
          </View>
          <View className="gap-3">
            <View className="flex-row items-start">
              <Ionicons
                name="time-outline"
                size={17}
                color="#B45309"
                className="mt-0.5"
              />
              <Text className="ml-2 flex-1 text-sm leading-5 text-amber-900">
                Chegue com 15 minutos de antecedência para o cadastro na
                recepção.
              </Text>
            </View>
            <View className="flex-row items-start">
              <Ionicons
                name="document-text-outline"
                size={17}
                color="#B45309"
                className="mt-0.5"
              />
              <Text className="ml-2 flex-1 text-sm leading-5 text-amber-900">
                Leve documento com foto, carteirinha do convênio e exames
                anteriores (se houver).
              </Text>
            </View>
            <View className="flex-row items-start">
              <Ionicons
                name="calendar-outline"
                size={17}
                color="#B45309"
                className="mt-0.5"
              />
              <Text className="ml-2 flex-1 text-sm leading-5 text-amber-900">
                Cancelamentos devem ser feitos com no mínimo 24 horas de
                antecedência para evitar cobrança.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="gap-2 border-t border-slate-200 bg-white px-5 py-3">
        <Button
          label={isRescheduling ? "Confirmar Remarcação" : "Confirmar Agendamento"}
          loading={confirming}
          loadingLabel="Confirmando..."
          onPress={handleConfirm}
          disabled={!hasValidSelection}
          className="w-full"
        />
        <Button
          label="Voltar e editar"
          variant="outline"
          onPress={() => navigation.goBack()}
          disabled={confirming}
          className="w-full"
        />
      </View>
    </SafeAreaView>
  );
}
