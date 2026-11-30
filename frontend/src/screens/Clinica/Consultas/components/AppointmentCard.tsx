import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { AppointmentCardProps } from "./interfaces/AppointmentCardProps";

const STATUS_STYLE = {
  pending: { label: "Pendente", border: "border-l-amber-500", badge: "bg-amber-50", text: "text-amber-600" },
  confirmed: { label: "Confirmado", border: "border-l-green-500", badge: "bg-green-50", text: "text-green-600" },
};

export function AppointmentCard({ appointment, busy, onConfirm, onCancel }: AppointmentCardProps) {
  const style = STATUS_STYLE[appointment.status];
  const doctorLine = [appointment.doctor.name, appointment.specialty].filter(Boolean).join(" · ");

  return (
    <View className={`mb-3 rounded-2xl border border-l-4 border-slate-200 bg-white p-4 ${style.border}`}>
      <View className="flex-row items-center">
        <Text className="text-base font-bold text-slate-800">{appointment.startsAt}</Text>
        <View className={`ml-2 rounded-full px-2.5 py-1 ${style.badge}`}>
          <Text className={`text-xs font-bold ${style.text}`}>{style.label}</Text>
        </View>
        <Text className="ml-auto text-xs text-slate-400">até {appointment.endsAt}</Text>
      </View>

      <View className="mt-3 flex-row items-center">
        <Ionicons name="person-outline" size={14} color="#64748B" />
        <Text className="ml-2 flex-1 text-base font-bold text-slate-800">{appointment.patient.name}</Text>
      </View>
      <View className="mt-1 flex-row items-center">
        <Ionicons name="medkit-outline" size={13} color="#94A3B8" />
        <Text className="ml-2 flex-1 text-xs text-slate-500">{doctorLine}</Text>
      </View>

      {/* Regra: só consultas pendentes podem ser confirmadas ou canceladas. */}
      {appointment.status === "pending" ? (
        <View className="mt-3 flex-row gap-2">
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={onConfirm}
            className="h-10 flex-1 items-center justify-center rounded-lg bg-green-600"
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-sm font-bold text-white">Confirmar</Text>
            )}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={onCancel}
            className="h-10 flex-1 items-center justify-center rounded-lg bg-red-50"
          >
            <Text className="text-sm font-bold text-red-500">Cancelar</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
