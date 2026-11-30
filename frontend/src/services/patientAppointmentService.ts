import { request } from "./apiClient";

export type PatientAppointmentStatus = "pending" | "confirmed";

export interface PatientAppointment {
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function isPatientAppointment(value: unknown): value is PatientAppointment {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    (value.status === "pending" || value.status === "confirmed") &&
    typeof value.clinicId === "number" &&
    (typeof value.specialtyId === "number" || value.specialtyId === null) &&
    isRecord(value.clinic) &&
    typeof value.clinic.name === "string" &&
    (typeof value.specialty === "string" || value.specialty === null) &&
    isRecord(value.doctor) &&
    typeof value.doctor.id === "number" &&
    typeof value.doctor.name === "string" &&
    typeof value.date === "string" &&
    typeof value.startsAt === "string" &&
    typeof value.endsAt === "string"
  );
}

export async function listMyAppointments(): Promise<PatientAppointment[]> {
  const payload = await request("GET", "/paciente/agendamentos");

  if (!Array.isArray(payload) || !payload.every(isPatientAppointment)) {
    throw new Error("O servidor retornou uma lista de consultas inválida.");
  }

  return payload;
}

export async function reschedulePatientAppointment(
  appointmentId: number,
  slotId: number,
  specialtyId: number,
): Promise<PatientAppointment> {
  const payload = await request(
    "PATCH",
    `/paciente/agendamentos/${appointmentId}/remarcar`,
    { slotId, specialtyId },
  );

  if (!isPatientAppointment(payload)) {
    throw new Error("O servidor retornou dados de consulta inválidos.");
  }

  return payload;
}
