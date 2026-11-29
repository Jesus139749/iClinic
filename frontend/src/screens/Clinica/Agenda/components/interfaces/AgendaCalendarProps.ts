import type { AvailabilityDay } from "../../../../../services/appointmentAvailabilityService";

export interface AgendaCalendarProps {
  month: Date;
  selectedDate: string;
  days: AvailabilityDay[];
  onChangeMonth: (month: Date) => void;
  onSelectDate: (date: string) => void;
}
