import type { ClinicAppointment } from "../../../../../services/appointmentService";

export interface AppointmentCardProps {
  appointment: ClinicAppointment;
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}
