export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "success" | "secondary" | "outline" | "danger";
  loading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  className?: string;
}
