import { request } from "./apiClient";
import {
  isAvailabilityDay,
  isDoctorAvailability,
  type AvailabilityDay,
  type AvailabilityPeriod,
  type DoctorAvailability,
} from "./appointmentAvailabilityService";

function toDay(payload: unknown): AvailabilityDay {
  if (!isAvailabilityDay(payload)) {
    throw new Error("O servidor retornou horários inválidos.");
  }

  return payload;
}

export async function getClinicAgenda(doctorId: number, month: string): Promise<DoctorAvailability> {
  const payload = await request("GET", `/clinica/agenda?doctorId=${doctorId}&month=${month}`);

  if (!isDoctorAvailability(payload)) {
    throw new Error("O servidor retornou a agenda inválida.");
  }

  return payload;
}

export async function addSlots(
  doctorId: number,
  date: string,
  startTimes: string[],
): Promise<AvailabilityDay> {
  return toDay(await request("POST", "/clinica/agenda/horarios", { doctorId, date, startTimes }));
}

export async function removeSlot(slotId: number): Promise<AvailabilityDay> {
  return toDay(await request("DELETE", `/clinica/agenda/horarios/${slotId}`));
}

export async function clearShift(
  doctorId: number,
  date: string,
  shift: AvailabilityPeriod,
): Promise<AvailabilityDay> {
  return toDay(
    await request("DELETE", `/clinica/agenda/turno?doctorId=${doctorId}&date=${date}&shift=${shift}`),
  );
}
