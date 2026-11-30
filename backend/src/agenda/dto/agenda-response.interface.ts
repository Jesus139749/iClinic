import type { ShiftPeriod } from '../shifts';

export type AvailabilityStatus = 'available' | 'unavailable';

export interface AvailabilitySlotResponse {
  id: number;
  startsAt: string;
  endsAt: string;
  period: ShiftPeriod;
  status: AvailabilityStatus;
}

export interface AvailabilityDayResponse {
  date: string;
  status: AvailabilityStatus;
  slots: AvailabilitySlotResponse[];
}

export interface DoctorAvailabilityResponse {
  clinicId: number;
  doctorId: number;
  month: string;
  days: AvailabilityDayResponse[];
}

export interface AppointmentResponse {
  id: number;
  slotId: number;
  status: 'pending' | 'confirmed';
  date: string;
  startsAt: string;
  endsAt: string;
  doctorId: number;
  doctorName: string;
  clinicId: number;
}
