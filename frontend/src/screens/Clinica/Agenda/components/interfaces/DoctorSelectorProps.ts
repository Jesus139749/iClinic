import type { Doctor } from "../../../../../services/doctorService";

export interface DoctorSelectorProps {
  doctors: Doctor[];
  selectedId: number | null;
  onSelect: (doctorId: number) => void;
  onSeeAll: () => void;
}
