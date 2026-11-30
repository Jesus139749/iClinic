import { request } from "./apiClient";

export type AppointmentStatus = "pending" | "confirmed";

export interface ClinicAppointment {
  id: number;
  date: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  patient: { id: number; name: string; email: string; phone: string | null };
  doctor: { id: number; name: string; crm: string };
  specialty: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function isClinicAppointment(value: unknown): value is ClinicAppointment {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.date === "string" &&
    typeof value.startsAt === "string" &&
    typeof value.endsAt === "string" &&
    (value.status === "pending" || value.status === "confirmed") &&
    isRecord(value.patient) &&
    typeof value.patient.name === "string" &&
    typeof value.patient.email === "string" &&
    isRecord(value.doctor) &&
    typeof value.doctor.id === "number" &&
    typeof value.doctor.name === "string" &&
    typeof value.doctor.crm === "string" &&
    (typeof value.specialty === "string" || value.specialty === null)
  );
}

export async function listClinicAppointments(date: string): Promise<ClinicAppointment[]> {
  const payload = await request("GET", `/clinica/consultas?date=${date}`);

  if (!Array.isArray(payload) || !payload.every(isClinicAppointment)) {
    throw new Error("O servidor retornou a lista de consultas inválida.");
  }

  return payload;
}

export async function getClinicAppointment(id: number): Promise<ClinicAppointment> {
  const payload = await request("GET", `/clinica/consultas/${id}`);

  if (!isClinicAppointment(payload)) {
    throw new Error("O servidor retornou dados de consulta inválidos.");
  }

  return payload;
}

export async function confirmAppointment(id: number): Promise<ClinicAppointment> {
  const payload = await request("PATCH", `/clinica/consultas/${id}/confirmar`);

  if (!isClinicAppointment(payload)) {
    throw new Error("O servidor retornou dados de consulta inválidos.");
  }

  return payload;
}

export async function cancelAppointment(id: number): Promise<void> {
  await request("DELETE", `/clinica/consultas/${id}`);
}
