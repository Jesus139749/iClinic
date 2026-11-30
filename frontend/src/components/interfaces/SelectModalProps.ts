import type { IconName } from "./IconName";
import type { SelectOption } from "./SelectOption";

export interface SelectModalProps<T> {
  icon: IconName;
  /** Texto do botão quando nada está selecionado (ex.: "Médico"). */
  placeholder: string;
  title: string;
  options: SelectOption<T>[];
  value: T | null;
  onChange: (value: T | null) => void;
  /** Rótulo da opção que limpa o filtro. */
  clearLabel?: string;
}
