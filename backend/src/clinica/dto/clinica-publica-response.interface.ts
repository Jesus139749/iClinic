export interface ClinicaListItem {
  id: number;
  name: string;
  image: string | null;
  address: string;
  specialties: string[];
}

export interface EspecialidadePublica {
  id: number;
  name: string;
}

export interface ClinicaMedicoPublico {
  id: number;
  name: string;
  image: string | null;
  specialties: EspecialidadePublica[];
}

export interface ClinicaDetalhe extends ClinicaListItem {
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
  doctors: ClinicaMedicoPublico[];
}
