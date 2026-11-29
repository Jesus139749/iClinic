import type { StatusCounts } from "../../interfaces/StatusCounts";
import type { StatusFilter } from "../../interfaces/StatusFilter";

export interface StatusChipsProps {
  value: StatusFilter;
  counts: StatusCounts;
  onChange: (status: StatusFilter) => void;
}
