import type { PatientAppointment } from "../interfaces/PatientAppointment";

function getDateOffset(days: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const MOCK_PATIENT_APPOINTMENTS: PatientAppointment[] = [
  {
    id: 1,
    specialty: "Cardiologia",
    doctorName: "Dra. Mariana Costa",
    date: getDateOffset(2),
    time: "09:30",
    status: "confirmed",
  },
  {
    id: 2,
    specialty: "Dermatologia",
    doctorName: "Dr. Rafael Mendes",
    date: getDateOffset(5),
    time: "14:00",
    status: "pending",
  },
  {
    id: 3,
    specialty: "Clínico Geral",
    doctorName: "Dra. Paula Ribeiro",
    date: getDateOffset(-4),
    time: "11:15",
    status: "confirmed",
  },
  {
    id: 4,
    specialty: "Ortopedia",
    doctorName: "Dr. Eduardo Lima",
    date: getDateOffset(7),
    time: "16:30",
    status: "cancelled",
  },
];
