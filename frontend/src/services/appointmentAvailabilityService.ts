import { request } from "./apiClient";

export type AvailabilityStatus = "available" | "unavailable";
export type AvailabilityDayStatus = AvailabilityStatus;
export type AvailabilitySlotStatus = AvailabilityStatus;
export type AvailabilityPeriod = "morning" | "afternoon" | "evening";

export interface AvailabilitySlot {
  id: number;
  startsAt: string;
  endsAt: string;
  period: AvailabilityPeriod;
  status: AvailabilitySlotStatus;
}

export interface AvailabilityDay {
  date: string;
  status: AvailabilityDayStatus;
  slots: AvailabilitySlot[];
}

export interface DoctorAvailability {
  clinicId: number;
  doctorId: number;
  month: string;
  days: AvailabilityDay[];
}

export interface Appointment {
  id: number;
  slotId: number;
  status: "pending" | "confirmed";
  date: string;
  startsAt: string;
  endsAt: string;
  doctorId: number;
  doctorName: string;
  clinicId: number;
}

const STATUSES = ["available", "unavailable"];
const PERIODS = ["morning", "afternoon", "evening"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function isAvailabilitySlot(value: unknown): value is AvailabilitySlot {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.startsAt === "string" &&
    typeof value.endsAt === "string" &&
    PERIODS.includes(value.period as string) &&
    STATUSES.includes(value.status as string)
  );
}

export function isAvailabilityDay(value: unknown): value is AvailabilityDay {
  return (
    isRecord(value) &&
    typeof value.date === "string" &&
    STATUSES.includes(value.status as string) &&
    Array.isArray(value.slots) &&
    value.slots.every(isAvailabilitySlot)
  );
}

export function isDoctorAvailability(value: unknown): value is DoctorAvailability {
  return (
    isRecord(value) &&
    typeof value.clinicId === "number" &&
    typeof value.doctorId === "number" &&
    typeof value.month === "string" &&
    Array.isArray(value.days) &&
    value.days.every(isAvailabilityDay)
  );
}

function isAppointment(value: unknown): value is Appointment {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.slotId === "number" &&
    (value.status === "pending" || value.status === "confirmed") &&
    typeof value.date === "string" &&
    typeof value.startsAt === "string" &&
    typeof value.doctorName === "string"
  );
}

export async function getDoctorAvailability(
  clinicId: number,
  doctorId: number,
  month: string,
): Promise<DoctorAvailability> {
  const payload = await request(
    "GET",
    `/clinica/${clinicId}/medicos/${doctorId}/disponibilidade?month=${month}`,
  );

  if (!isDoctorAvailability(payload)) {
    throw new Error("O servidor retornou a disponibilidade inválida.");
  }

  return payload;
}

export async function bookAppointment(slotId: number, specialtyId: number): Promise<Appointment> {
  const payload = await request("POST", "/paciente/agendamentos", { slotId, specialtyId });

  if (!isAppointment(payload)) {
    throw new Error("O servidor retornou dados de agendamento inválidos.");
  }

  return payload;
}
