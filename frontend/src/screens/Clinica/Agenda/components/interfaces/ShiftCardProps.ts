import type { Shift } from "../../../../../utils/interfaces/Shift";
import type { ShiftSummary } from "../../interfaces/ShiftSummary";

export interface ShiftCardProps {
  shift: Shift;
  summary: ShiftSummary;
  selected: boolean;
  onPress: () => void;
}
