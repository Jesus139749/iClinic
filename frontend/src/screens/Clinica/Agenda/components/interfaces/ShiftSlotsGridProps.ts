import type { Shift } from "../../../../../utils/interfaces/Shift";
import type { SlotCell } from "../../interfaces/SlotCell";

export interface ShiftSlotsGridProps {
  shift: Shift;
  cells: SlotCell[];
  busyTime: string | null;
  disabled: boolean;
  onPressCell: (cell: SlotCell) => void;
}
