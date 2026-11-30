import type { CalendarCell } from "./interfaces/CalendarCell";

export const WEEK_DAYS = ["D", "S", "T", "Q", "Q", "S", "S"];

const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
const SHORT_MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const SHORT_WEEK_DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function getDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function toDateKey(date: Date): string {
  return getDateKey(date.getFullYear(), date.getMonth(), date.getDate());
}

export function todayKey(): string {
  return toDateKey(new Date());
}

/** "YYYY-MM" do mês (primeiro dia) informado. */
export function getMonthKey(month: Date): string {
  return `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addMonths(month: Date, amount: number): Date {
  return new Date(month.getFullYear(), month.getMonth() + amount, 1);
}

export function formatMonthTitle(month: Date): string {
  return `${MONTHS[month.getMonth()]} ${month.getFullYear()}`;
}

/** Ex.: "10 Jul, Qui". */
export function formatDayHeader(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00`);
  return `${date.getDate()} ${SHORT_MONTHS[date.getMonth()]}, ${SHORT_WEEK_DAYS[date.getDay()]}`;
}

export function addDays(dateKey: string, amount: number): string {
  const date = new Date(`${dateKey}T00:00:00`);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

/** Ex.: "12 jan 2026". */
export function formatShortDate(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00`);
  return `${date.getDate()} ${SHORT_MONTHS[date.getMonth()].toLowerCase()} ${date.getFullYear()}`;
}

const WEEK_DAY_NAMES = [
  "Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado",
];

/** Ex.: "18 de Julho de 2025 (Sexta-feira)". */
export function formatLongDate(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00`);
  return `${date.getDate()} de ${MONTHS[date.getMonth()]} de ${date.getFullYear()} (${WEEK_DAY_NAMES[date.getDay()]})`;
}

export function formatDate(dateKey: string): string {
  return new Date(`${dateKey}T00:00:00`).toLocaleDateString("pt-BR");
}

/** Dias da grade do mês, completando a primeira e a última semana com os meses vizinhos. */
export function getCalendarCells(month: Date): CalendarCell[] {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const total = Math.ceil((first.getDay() + daysInMonth) / 7) * 7;

  return Array.from({ length: total }, (_, index) => {
    const date = new Date(year, monthIndex, index - first.getDay() + 1);
    return { date: toDateKey(date), day: date.getDate(), inMonth: date.getMonth() === monthIndex };
  });
}

export function isPastDate(dateKey: string): boolean {
  return dateKey < todayKey();
}

/** Um horário já passou quando seu início é anterior ou igual a agora. */
export function isPastTime(dateKey: string, time: string, now = new Date()): boolean {
  const today = toDateKey(now);
  if (dateKey !== today) return dateKey < today;
  const current = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return time <= current;
}
