import type { ClinicAppointment } from "../../../../../services/appointmentService";

export interface AppointmentCardProps {
  appointment: ClinicAppointment;
  busy: boolean;
  onPress: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}
