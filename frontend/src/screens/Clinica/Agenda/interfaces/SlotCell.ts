import type { AvailabilitySlot } from "../../../../services/appointmentAvailabilityService";

/** Um horário possível do turno; `slot` existe quando ele está cadastrado. */
export interface SlotCell {
  time: string;
  slot: AvailabilitySlot | null;
  past: boolean;
}
