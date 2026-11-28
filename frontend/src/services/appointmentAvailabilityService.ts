export type AvailabilityDayStatus = "available" | "partial" | "unavailable";
export type AvailabilityPeriod = "morning" | "afternoon";
export type AvailabilitySlotStatus = "available" | "occupied";

export interface AvailabilitySlot {
  id: string;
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
