import type { IconName } from "../../components/interfaces/IconName";
import type { AvailabilityPeriod } from "../../services/appointmentAvailabilityService";

export interface Shift {
  period: AvailabilityPeriod;
  label: string;
  start: string;
  end: string;
  icon: IconName;
}
