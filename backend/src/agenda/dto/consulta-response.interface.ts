export type ConsultaStatus = 'pending' | 'confirmed';

export interface ConsultaResponse {
  id: number;
  date: string;
  startsAt: string;
  endsAt: string;
  status: ConsultaStatus;
  patient: {
    id: number;
    name: string;
    email: string;
    phone: string | null;
  };
  doctor: { id: number; name: string; crm: string };
  specialty: string | null;
}
