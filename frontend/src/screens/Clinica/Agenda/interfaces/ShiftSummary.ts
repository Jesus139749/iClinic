import type { ShiftStatus } from "./ShiftStatus";

export interface ShiftSummary {
  total: number;
  free: number;
  status: ShiftStatus;
}
