export interface DaySwitcherProps {
  label: string;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}
