import type { StatusFilter } from "./StatusFilter";

export interface AppointmentFilters {
  doctorId: number | null;
  specialty: string | null;
  status: StatusFilter;
}
