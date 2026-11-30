export type PatientAppointmentStatus = 'pending' | 'confirmed';

export interface PatientAppointmentResponse {
  id: number;
  status: PatientAppointmentStatus;
  clinicId: number;
  specialtyId: number | null;
  clinic: { name: string };
  specialty: string | null;
  doctor: { id: number; name: string };
  date: string;
  startsAt: string;
  endsAt: string;
}
