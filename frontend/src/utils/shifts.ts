import type { AvailabilityPeriod } from "../services/appointmentAvailabilityService";
import type { Shift } from "./interfaces/Shift";

// Regra (igual ao backend): horários de 30 minutos, do início até meia hora antes do fim do turno.
export const SHIFTS: Shift[] = [
  { period: "morning", label: "Manhã", start: "08:00", end: "12:00", icon: "sunny-outline" },
  { period: "afternoon", label: "Tarde", start: "13:00", end: "18:00", icon: "partly-sunny-outline" },
  { period: "evening", label: "Noite", start: "18:00", end: "21:00", icon: "moon-outline" },
];

const SLOT_MINUTES = 30;

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function fromMinutes(total: number): string {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function getShift(period: AvailabilityPeriod): Shift {
  return SHIFTS.find((shift) => shift.period === period) ?? SHIFTS[0];
}

export function getShiftSlotTimes(period: AvailabilityPeriod): string[] {
  const shift = getShift(period);
  const times: string[] = [];
  for (let m = toMinutes(shift.start); m + SLOT_MINUTES <= toMinutes(shift.end); m += SLOT_MINUTES) {
    times.push(fromMinutes(m));
  }
  return times;
}

export function addThirtyMinutes(time: string): string {
  return fromMinutes(toMinutes(time) + SLOT_MINUTES);
}
