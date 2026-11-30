import type { NavigatorScreenParams } from "@react-navigation/native";

export type AppointmentStackParamList = {
  DetalhesClinica: { clinicId: number };
  EscolherEspecialidade: { clinicId: number };
  EscolherMedico: { clinicId: number; specialtyId: number; specialty: string };
  SeleccionarHorario: {
    clinicId: number;
    specialtyId: number;
    specialty: string;
    doctorId: number;
    rescheduleAppointmentId?: number;
  };
  RevisarAgendamento: {
    clinicId: number;
    clinicName: string;
    clinicAddress: string;
    doctorId: number;
    doctorName: string;
    doctorImage: string | null;
    specialtyId: number;
    specialty: string;
    slotId: number;
    appointmentDate: string;
    startsAt: string;
    endsAt: string;
    rescheduleAppointmentId?: number;
  };
};

export type RootStackParamList = {
  Home: undefined;
  Login: undefined;
  CadastroPaciente: undefined;
  CadastroClinica: undefined;
  DashboardPaciente: undefined;
  DashboardClinica: undefined;
  CadastroMedico: undefined;
  EditarMedico: { doctorId: number };
  DetalhesConsulta: { appointmentId: number };
  Agendamento: NavigatorScreenParams<AppointmentStackParamList>;
};

export type PatientTabParamList = {
  Inicio: undefined;
  Consultas: undefined;
  Buscar: undefined;
  Perfil: undefined;
};
