export interface PatientAppointment {
  id: number;
  specialty: string;
  doctorName: string;
  date: string;
  time: string;
  status: "confirmed" | "pending" | "cancelled";
}
