import type { IconName } from "../../../../../components/interfaces/IconName";

export interface PersonRowProps {
  icon: IconName;
  name: string;
  highlight?: string | null;
  details: string[];
}
